export declare enum ApplicationStatus {
    Applied = "Applied",
    UnderReview = "Under Review",
    InterviewScheduled = "Interview Scheduled",
    Accepted = "Accepted",
    Rejected = "Rejected"
}
export declare class CreateApplicationDto {
    jobId: string;
    name: string;
    email: string;
    resumeUrl: string;
    coverLetter?: string;
}
export declare class UpdateApplicationDto {
    status: ApplicationStatus;
}
