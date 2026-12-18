import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { createHash } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import { AcceptInvitationDto, LoginDto, RegisterDto } from './auth.dto';

type UserRow = { id: string; full_name: string; email: string; role: 'job_seeker' | 'recruiter'; password_hash?: string };

@Injectable()
export class AuthService {
  constructor(private readonly database: DatabaseService, private readonly jwt: JwtService) {}

  async register(input: RegisterDto) {
    const passwordHash = await hash(input.password, 12);
    try {
      const { rows } = await this.database.query<UserRow>(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, 'job_seeker')
         RETURNING id, full_name, email, role`,
        [input.fullName.trim(), input.email.trim(), passwordHash],
      );
      return this.issueToken(rows[0]);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }
  }

  async login(input: LoginDto) {
    const { rows } = await this.database.query<UserRow>(
      'SELECT id, full_name, email, role, password_hash FROM users WHERE email = $1',
      [input.email.trim()],
    );
    const user = rows[0];
    if (!user?.password_hash || !(await compare(input.password, user.password_hash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    return this.issueToken(user);
  }

  async acceptInvitation(input: AcceptInvitationDto) {
    const passwordHash = await hash(input.password, 12);
    const tokenHash = createHash('sha256').update(input.token).digest('hex');
    try {
      const user = await this.database.withTransaction(async (client) => {
        const { rows: invitations } = await client.query<{ id: string; email: string; company_id: string }>(
          `SELECT id, email, company_id
           FROM recruiter_invitations
           WHERE token_hash = $1 AND expires_at > NOW()
           FOR UPDATE`,
          [tokenHash],
        );
        const invitation = invitations[0];
        if (!invitation) throw new NotFoundException('This invitation is invalid or has expired.');

        const { rows } = await client.query<UserRow>(
          `INSERT INTO users (full_name, email, password_hash, role)
           VALUES ($1, $2, $3, 'recruiter')
           RETURNING id, full_name, email, role`,
          [input.fullName.trim(), invitation.email, passwordHash],
        );
        await client.query(
          `INSERT INTO recruiter_members (user_id, company_id, invited_by)
           VALUES ($1, $2, (SELECT invited_by FROM recruiter_invitations WHERE id = $3))`,
          [rows[0].id, invitation.company_id, invitation.id],
        );
        await client.query('DELETE FROM recruiter_invitations WHERE id = $1', [invitation.id]);
        return rows[0];
      });
      return this.issueToken(user);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('An account with this email already exists. Sign in with that account or use another email.');
      }
      throw error;
    }
  }

  private issueToken(user: UserRow) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const { password_hash: _passwordHash, ...safeUser } = user;
    return { accessToken: this.jwt.sign(payload), user: safeUser };
  }
}