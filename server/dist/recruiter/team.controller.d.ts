import { Request } from 'express';
import { AuthUser } from '../auth/jwt.strategy';
import { CreateInvitationDto } from './team.dto';
import { TeamService } from './team.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class TeamController {
    private readonly team;
    constructor(team: TeamService);
    getTeam(request: AuthenticatedRequest): Promise<{
        companyName: string;
        isPrimary: boolean;
        members: import("pg").QueryResultRow[];
        invitations: import("pg").QueryResultRow[];
    }>;
    createInvitation(input: CreateInvitationDto, request: AuthenticatedRequest): Promise<{
        token: string;
    }>;
}
export {};
