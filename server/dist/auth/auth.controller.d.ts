import { AuthService } from './auth.service';
import { AcceptInvitationDto, LoginDto, RegisterDto } from './auth.dto';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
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
}
