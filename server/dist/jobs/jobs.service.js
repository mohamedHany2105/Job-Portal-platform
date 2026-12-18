"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JobsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let JobsService = class JobsService {
    database;
    constructor(database) {
        this.database = database;
    }
    async findAll(filters) {
        const conditions = ["j.status = 'published'"];
        const values = [];
        const addFilter = (column, value, pattern = false) => {
            if (!value)
                return;
            values.push(pattern ? `%${value}%` : value);
            conditions.push(`${column} ${pattern ? 'ILIKE' : '='} $${values.length}`);
        };
        addFilter('j.title', filters.search, true);
        addFilter('j.location', filters.location, true);
        addFilter('j.employment_type', filters.type);
        addFilter('j.category', filters.category);
        addFilter('j.experience_level', filters.experience);
        addFilter('j.workplace_type', filters.workplace);
        const { rows } = await this.database.query(`SELECT j.id, j.title, j.category, j.location, j.workplace_type, j.employment_type,
              j.experience_level, j.salary_min, j.salary_max, j.description,
              j.requirements, j.benefits, j.created_at,
              c.id AS company_id, c.name AS company_name, c.logo_url AS company_logo,
              c.website AS company_website,
              (SELECT COUNT(*)::int FROM applications a WHERE a.job_id = j.id) AS application_count
       FROM jobs j JOIN companies c ON c.id = j.company_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY j.created_at DESC`, values);
        return rows;
    }
    async findOne(id) {
        const { rows } = await this.database.query(`SELECT j.id, j.title, j.category, j.location, j.workplace_type, j.employment_type,
              j.experience_level, j.salary_min, j.salary_max, j.description,
              j.requirements, j.benefits, j.created_at,
              c.id AS company_id, c.name AS company_name, c.logo_url AS company_logo,
              c.website AS company_website, c.description AS company_description
       FROM jobs j JOIN companies c ON c.id = j.company_id
       WHERE j.id = $1 AND j.status = 'published'`, [id]);
        return rows[0] ?? null;
    }
    async findForRecruiter(user) {
        const { rows } = await this.database.query(`SELECT j.id, j.title, j.status, j.created_at, c.name AS company_name
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY j.created_at DESC`, [user.id]);
        return rows;
    }
    async create(input, user) {
        if (input.salaryMin !== undefined && input.salaryMax !== undefined && input.salaryMin > input.salaryMax) {
            throw new common_1.BadRequestException('Minimum salary cannot exceed maximum salary.');
        }
        const { rows: companies } = await this.database.query(`SELECT c.id
       FROM companies c
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY (c.owner_id = $1) DESC
       LIMIT 1`, [user.id]);
        if (!companies[0]) {
            throw new common_1.ForbiddenException('Your recruiter account is not associated with a company.');
        }
        const { rows } = await this.database.query(`INSERT INTO jobs
         (company_id, recruiter_id, title, category, location, workplace_type, employment_type,
          experience_level, salary_min, salary_max, description, requirements, benefits, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'published')
       RETURNING id, title, category, location, workplace_type, employment_type, experience_level,
         salary_min, salary_max, description, requirements, benefits, created_at`, [
            companies[0].id, user.id, input.title.trim(), input.category.trim(), input.location.trim(),
            input.workplaceType, input.employmentType, input.experienceLevel,
            input.salaryMin ?? null, input.salaryMax ?? null, input.description.trim(),
            input.requirements.map((item) => item.trim()).filter(Boolean),
            input.benefits.map((item) => item.trim()).filter(Boolean),
        ]);
        return { ...rows[0], company_id: companies[0].id };
    }
};
exports.JobsService = JobsService;
exports.JobsService = JobsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], JobsService);
//# sourceMappingURL=jobs.service.js.map