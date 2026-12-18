import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthUser } from '../auth/jwt.strategy';
import { DatabaseService } from '../database/database.service';
import { ApplicationStatus, CreateApplicationDto } from './application.dto';

@Injectable()
export class ApplicationsService {
  constructor(private readonly database: DatabaseService) {}

  async create(input: CreateApplicationDto, user: AuthUser) {
    try {
      const { rows } = await this.database.query(
        `INSERT INTO applications
           (job_id, applicant_user_id, applicant_name, applicant_email, resume_url, cover_letter)
         SELECT id, $2, $3, $4, $5, $6 FROM jobs WHERE id = $1 AND status = 'published'
         RETURNING id, job_id, applicant_name, applicant_email, resume_url, cover_letter, status, submitted_at`,
        [input.jobId, user.id, input.name.trim(), input.email.trim(), input.resumeUrl, input.coverLetter?.trim() ?? ''],
      );
      if (!rows[0]) throw new NotFoundException('Job not found.');
      return rows[0];
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('You have already applied to this job with this email.');
      }
      throw error;
    }
  }

  async findMine(user: AuthUser) {
    const { rows } = await this.database.query(
      `SELECT a.id, a.job_id, a.applicant_name, a.applicant_email, a.status, a.submitted_at,
              j.title AS job_title, c.name AS company_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE a.applicant_user_id = $1
       ORDER BY a.submitted_at DESC`,
      [user.id],
    );
    return rows;
  }

  async findForRecruiter(user: AuthUser) {
    const { rows } = await this.database.query(
      `SELECT a.id, a.job_id, a.applicant_name, a.applicant_email, a.resume_url,
              a.cover_letter, a.status, a.submitted_at, j.title AS job_title,
              c.name AS company_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY a.submitted_at DESC`,
      [user.id],
    );
    return rows;
  }

  async updateStatus(id: string, status: ApplicationStatus, user: AuthUser) {
    const { rows } = await this.database.query(
      `UPDATE applications a
       SET status = $2, updated_at = NOW()
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE a.id = $1 AND a.job_id = j.id
         AND (c.owner_id = $3 OR EXISTS (
           SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $3
         ))
       RETURNING a.id, a.job_id, a.applicant_name, a.applicant_email, a.status, a.updated_at`,
      [id, status, user.id],
    );
    if (!rows[0]) throw new NotFoundException('Application not found.');
    return rows[0];
  }
}