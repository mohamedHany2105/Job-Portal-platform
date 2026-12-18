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
exports.ApplicationsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let ApplicationsService = class ApplicationsService {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input, user) {
        try {
            const { rows } = await this.database.query(`INSERT INTO applications
           (job_id, applicant_user_id, applicant_name, applicant_email, resume_url, cover_letter)
         SELECT id, $2, $3, $4, $5, $6 FROM jobs WHERE id = $1 AND status = 'published'
         RETURNING id, job_id, applicant_name, applicant_email, resume_url, cover_letter, status, submitted_at`, [input.jobId, user.id, input.name.trim(), input.email.trim(), input.resumeUrl, input.coverLetter?.trim() ?? '']);
            if (!rows[0])
                throw new common_1.NotFoundException('Job not found.');
            return rows[0];
        }
        catch (error) {
            if (error.code === '23505') {
                throw new common_1.ConflictException('You have already applied to this job with this email.');
            }
            throw error;
        }
    }
    async findMine(user) {
        const { rows } = await this.database.query(`SELECT a.id, a.job_id, a.applicant_name, a.applicant_email, a.status, a.submitted_at,
              j.title AS job_title, c.name AS company_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE a.applicant_user_id = $1
       ORDER BY a.submitted_at DESC`, [user.id]);
        return rows;
    }
    async findForRecruiter(user) {
        const { rows } = await this.database.query(`SELECT a.id, a.job_id, a.applicant_name, a.applicant_email, a.resume_url,
              a.cover_letter, a.status, a.submitted_at, j.title AS job_title,
              c.name AS company_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY a.submitted_at DESC`, [user.id]);
        return rows;
    }
    async updateStatus(id, status, user) {
        const { rows } = await this.database.query(`UPDATE applications a
       SET status = $2, updated_at = NOW()
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE a.id = $1 AND a.job_id = j.id
         AND (c.owner_id = $3 OR EXISTS (
           SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $3
         ))
       RETURNING a.id, a.job_id, a.applicant_name, a.applicant_email, a.status, a.updated_at`, [id, status, user.id]);
        if (!rows[0])
            throw new common_1.NotFoundException('Application not found.');
        return rows[0];
    }
};
exports.ApplicationsService = ApplicationsService;
exports.ApplicationsService = ApplicationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], ApplicationsService);
//# sourceMappingURL=applications.service.js.map