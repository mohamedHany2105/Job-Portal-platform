import { DatabaseService } from '../database/database.service';
export declare class JobsService {
    private readonly database;
    constructor(database: DatabaseService);
    findAll(filters: Record<string, string>): Promise<import("pg").QueryResultRow[]>;
    findOne(id: string): Promise<import("pg").QueryResultRow>;
}
