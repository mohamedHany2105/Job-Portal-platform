import { JobsService } from './jobs.service';
export declare class JobsController {
    private readonly jobs;
    constructor(jobs: JobsService);
    findAll(filters: Record<string, string>): Promise<import("pg").QueryResultRow[]>;
    findOne(id: string): Promise<import("pg").QueryResultRow>;
}
