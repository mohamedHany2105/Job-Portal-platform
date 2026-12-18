import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { AcceptInvitationDto, LoginDto, RegisterDto } from './auth.dto';
export declare class AuthService {
    private readonly database;
    private readonly jwt;
    constructor(database: DatabaseService, jwt: JwtService);
    register(input: RegisterDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            full_name: string;
            email: string;
            role: "job_seeker" | "recruiter";
        };
    }>;
    login(input: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            full_name: string;
            email: string;
            role: "job_seeker" | "recruiter";
        };
    }>;
    acceptInvitation(input: AcceptInvitationDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            full_name: string;
            email: string;
            role: "job_seeker" | "recruiter";
        };
    }>;
    private issueToken;
}
