import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export type AppRole = 'job_seeker' | 'recruiter';
export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);