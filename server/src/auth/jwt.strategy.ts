import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export type AuthUser = { id: string; email: string; role: 'job_seeker' | 'recruiter' };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'development-only-change-this-secret',
    });
  }

  validate(payload: { sub: string; email: string; role: AuthUser['role'] }): AuthUser {
    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}