export declare const ROLES_KEY = "roles";
export type AppRole = 'job_seeker' | 'recruiter';
export declare const Roles: (...roles: AppRole[]) => import("@nestjs/common").CustomDecorator<string>;
