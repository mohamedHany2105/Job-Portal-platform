import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { AuthUser } from '../auth/jwt.strategy';
import { DatabaseService } from '../database/database.service';

type Company = { id: string; name: string; owner_id: string };

@Injectable()
export class TeamService {
  constructor(private readonly database: DatabaseService) {}

  async getTeam(user: AuthUser) {
    const company = await this.findCompany(user);
    const [{ rows: members }, { rows: invitations }] = await Promise.all([
      this.database.query(
        `SELECT u.id, u.full_name, u.email, (u.id = c.owner_id) AS is_primary
         FROM users u
         JOIN companies c ON c.owner_id = u.id
         WHERE c.id = $1
         UNION ALL
         SELECT u.id, u.full_name, u.email, FALSE AS is_primary
         FROM recruiter_members rm
         JOIN users u ON u.id = rm.user_id
         WHERE rm.company_id = $1
         ORDER BY is_primary DESC, full_name`,
        [company.id],
      ),
      this.database.query(
        `SELECT id, email, expires_at, created_at
         FROM recruiter_invitations
         WHERE company_id = $1 AND expires_at > NOW()
         ORDER BY created_at DESC`,
        [company.id],
      ),
    ]);
    return {
      companyName: company.name,
      isPrimary: company.owner_id === user.id,
      members,
      invitations: company.owner_id === user.id ? invitations : [],
    };
  }

  async createInvitation(email: string, user: AuthUser) {
    const company = await this.findCompany(user);
    if (company.owner_id !== user.id) {
      throw new ForbiddenException('Only the primary recruiter can invite teammates.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { rows: existingUsers } = await this.database.query(
      'SELECT id FROM users WHERE LOWER(email) = $1',
      [normalizedEmail],
    );
    if (existingUsers[0]) {
      throw new ConflictException('An account already exists for this email.');
    }

    const token = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const { rows } = await this.database.query(
      `INSERT INTO recruiter_invitations (company_id, email, token_hash, invited_by, expires_at)
       VALUES ($1, $2, $3, $4, NOW() + INTERVAL '7 days')
       ON CONFLICT (company_id, email) DO UPDATE
         SET token_hash = EXCLUDED.token_hash,
             invited_by = EXCLUDED.invited_by,
             expires_at = EXCLUDED.expires_at,
             created_at = NOW()
       RETURNING email, expires_at`,
      [company.id, normalizedEmail, tokenHash, user.id],
    );
    return { ...rows[0], token };
  }

  private async findCompany(user: AuthUser): Promise<Company> {
    const { rows } = await this.database.query<Company>(
      `SELECT c.id, c.name, c.owner_id
       FROM companies c
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY (c.owner_id = $1) DESC
       LIMIT 1`,
      [user.id],
    );
    if (!rows[0]) throw new NotFoundException('No recruiter company is associated with this account.');
    return rows[0];
  }
}
