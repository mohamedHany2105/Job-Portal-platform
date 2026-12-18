import { OnModuleDestroy } from '@nestjs/common';
import { QueryResult, QueryResultRow } from 'pg';
export declare class DatabaseService implements OnModuleDestroy {
    private readonly pool;
    constructor();
    query<T extends QueryResultRow = QueryResultRow>(text: string, values?: Array<string | number | boolean | null | string[] | undefined>): Promise<QueryResult<T>>;
    onModuleDestroy(): Promise<void>;
}
