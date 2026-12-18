import { AuthUser } from '../auth/jwt.strategy';
import { DatabaseService } from '../database/database.service';
export declare class TeamService {
    private readonly database;
    constructor(database: DatabaseService);
    getTeam(user: AuthUser): Promise<{
        companyName: string;
        isPrimary: boolean;
        members: import("pg").QueryResultRow[];
        invitations: import("pg").QueryResultRow[];
    }>;
    createInvitation(email: string, user: AuthUser): Promise<{
        token: string;
    }>;
    private findCompany;
}
