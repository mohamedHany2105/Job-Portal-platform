import { AuthUser } from '../auth/jwt.strategy';
import { DatabaseService } from '../database/database.service';
import { ApplicationStatus, CreateApplicationDto } from './application.dto';
export declare class ApplicationsService {
    private readonly database;
    constructor(database: DatabaseService);
    create(input: CreateApplicationDto, user: AuthUser): Promise<import("pg").QueryResultRow>;
    findMine(user: AuthUser): Promise<import("pg").QueryResultRow[]>;
    findForRecruiter(user: AuthUser): Promise<import("pg").QueryResultRow[]>;
    updateStatus(id: string, status: ApplicationStatus, user: AuthUser): Promise<import("pg").QueryResultRow>;
}
