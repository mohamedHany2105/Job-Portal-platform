import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { DatabaseService } from '../database/database.service';
import { LoginDto, RegisterDto } from './auth.dto';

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

  private issueToken(user: UserRow) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const { password_hash: _passwordHash, ...safeUser } = user;
    return { accessToken: this.jwt.sign(payload), user: safeUser };
  }
}