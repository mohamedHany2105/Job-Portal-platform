import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthUser } from '../auth/jwt.strategy';
import { DatabaseService } from '../database/database.service';
import { CreateJobDto } from './jobs.dto';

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

  async findForRecruiter(user: AuthUser) {
    const { rows } = await this.database.query(
      `SELECT j.id, j.title, j.status, j.created_at, c.name AS company_name
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY j.created_at DESC`,
      [user.id],
    );
    return rows;
  }

  async create(input: CreateJobDto, user: AuthUser) {
    if (input.salaryMin !== undefined && input.salaryMax !== undefined && input.salaryMin > input.salaryMax) {
      throw new BadRequestException('Minimum salary cannot exceed maximum salary.');
    }
    const { rows: companies } = await this.database.query<{ id: string }>(
      `SELECT c.id
       FROM companies c
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY (c.owner_id = $1) DESC
       LIMIT 1`,
      [user.id],
    );
    if (!companies[0]) {
      throw new ForbiddenException('Your recruiter account is not associated with a company.');
    }

    const { rows } = await this.database.query(
      `INSERT INTO jobs
         (company_id, recruiter_id, title, category, location, workplace_type, employment_type,
          experience_level, salary_min, salary_max, description, requirements, benefits, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'published')
       RETURNING id, title, category, location, workplace_type, employment_type, experience_level,
         salary_min, salary_max, description, requirements, benefits, created_at`,
      [
        companies[0].id, user.id, input.title.trim(), input.category.trim(), input.location.trim(),
        input.workplaceType, input.employmentType, input.experienceLevel,
        input.salaryMin ?? null, input.salaryMax ?? null, input.description.trim(),
        input.requirements.map((item) => item.trim()).filter(Boolean),
        input.benefits.map((item) => item.trim()).filter(Boolean),
      ],
    );
    return { ...rows[0], company_id: companies[0].id };
  }
}