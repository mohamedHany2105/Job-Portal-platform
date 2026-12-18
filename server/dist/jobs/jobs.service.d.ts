import { AuthUser } from '../auth/jwt.strategy';
import { DatabaseService } from '../database/database.service';
import { CreateJobDto } from './jobs.dto';
export declare class JobsService {
    private readonly database;
    constructor(database: DatabaseService);
    findAll(filters: Record<string, string>): Promise<import("pg").QueryResultRow[]>;
    findOne(id: string): Promise<import("pg").QueryResultRow>;
    findForRecruiter(user: AuthUser): Promise<import("pg").QueryResultRow[]>;
    create(input: CreateJobDto, user: AuthUser): Promise<{
        company_id: string;
    }>;
}
