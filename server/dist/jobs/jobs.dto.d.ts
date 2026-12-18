export declare class CreateJobDto {
    title: string;
    category: string;
    location: string;
    workplaceType: string;
    employmentType: string;
    experienceLevel: string;
    salaryMin?: number;
    salaryMax?: number;
    description: string;
    requirements: string[];
    benefits: string[];
}
