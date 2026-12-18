import { Request } from 'express';
import { AuthUser } from '../auth/jwt.strategy';
import { CreateApplicationDto, UpdateApplicationDto } from './application.dto';
import { ApplicationsService } from './applications.service';
type AuthenticatedRequest = Request & {
    user: AuthUser;
};
export declare class ApplicationsController {
    private readonly applications;
    constructor(applications: ApplicationsService);
    create(input: CreateApplicationDto, request: AuthenticatedRequest): Promise<import("pg").QueryResultRow>;
    findMine(request: AuthenticatedRequest): Promise<import("pg").QueryResultRow[]>;
    findForRecruiter(request: AuthenticatedRequest): Promise<import("pg").QueryResultRow[]>;
    updateStatus(id: string, input: UpdateApplicationDto, request: AuthenticatedRequest): Promise<import("pg").QueryResultRow>;
}
export {};
