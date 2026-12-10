import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class JobsService {
  constructor(private readonly database: DatabaseService) {}

  async findAll(filters: Record<string, string>) {
    const conditions = ["j.status = 'published'"];
    const values: string[] = [];
    const addFilter = (column: string, value?: string, pattern = false) => {
      if (!value) return;
      values.push(pattern ? `%${value}%` : value);
      conditions.push(`${column} ${pattern ? 'ILIKE' : '='} $${values.length}`);
    };

    addFilter('j.title', filters.search, true);
    addFilter('j.location', filters.location, true);
    addFilter('j.employment_type', filters.type);
    addFilter('j.category', filters.category);
    addFilter('j.experience_level', filters.experience);
    addFilter('j.workplace_type', filters.workplace);

    const { rows } = await this.database.query(
      `SELECT j.id, j.title, j.category, j.location, j.workplace_type, j.employment_type,
              j.experience_level, j.salary_min, j.salary_max, j.description,
              j.requirements, j.benefits, j.created_at,
              c.id AS company_id, c.name AS company_name, c.logo_url AS company_logo,
              c.website AS company_website,
              (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = j.id) AS application_count
       FROM jobs j JOIN companies c ON c.id = j.company_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY j.created_at DESC`,
      values,
    );
    return rows;
  }

  async findOne(id: string) {
    const { rows } = await this.database.query(
      `SELECT j.id, j.title, j.category, j.location, j.workplace_type, j.employment_type,
              j.experience_level, j.salary_min, j.salary_max, j.description,
              j.requirements, j.benefits, j.created_at,
              c.id AS company_id, c.name AS company_name, c.logo_url AS company_logo,
              c.website AS company_website, c.description AS company_description
       FROM jobs j JOIN companies c ON c.id = j.company_id
       WHERE j.id = $1 AND j.status = 'published'`,
      [id],
    );
    return rows[0] ?? null;
  }
}