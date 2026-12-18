import { Request } from 'express';
import { AuthUser } from '../auth/jwt.strategy';
import { CreateJobDto } from './jobs.dto';
import { JobsService } from './jobs.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class JobsController {
    private readonly jobs;
    constructor(jobs: JobsService);
    findAll(filters: Record<string, string>): Promise<import("pg").QueryResultRow[]>;
    findForRecruiter(request: AuthenticatedRequest): Promise<import("pg").QueryResultRow[]>;
    create(input: CreateJobDto, request: AuthenticatedRequest): Promise<{
        company_id: string;
    }>;
    findOne(id: string): Promise<import("pg").QueryResultRow>;
}
export {};
