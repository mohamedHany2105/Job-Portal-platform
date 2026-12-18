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
exports.TeamService = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const database_service_1 = require("../database/database.service");
let TeamService = class TeamService {
    database;
    constructor(database) {
        this.database = database;
    }
    async getTeam(user) {
        const company = await this.findCompany(user);
        const [{ rows: members }, { rows: invitations }] = await Promise.all([
            this.database.query(`SELECT u.id, u.full_name, u.email, (u.id = c.owner_id) AS is_primary
         FROM users u
         JOIN companies c ON c.owner_id = u.id
         WHERE c.id = $1
         UNION ALL
         SELECT u.id, u.full_name, u.email, FALSE AS is_primary
         FROM recruiter_members rm
         JOIN users u ON u.id = rm.user_id
         WHERE rm.company_id = $1
         ORDER BY is_primary DESC, full_name`, [company.id]),
            this.database.query(`SELECT id, email, expires_at, created_at
         FROM recruiter_invitations
         WHERE company_id = $1 AND expires_at > NOW()
         ORDER BY created_at DESC`, [company.id]),
        ]);
        return {
            companyName: company.name,
            isPrimary: company.owner_id === user.id,
            members,
            invitations: company.owner_id === user.id ? invitations : [],
        };
    }
    async createInvitation(email, user) {
        const company = await this.findCompany(user);
        if (company.owner_id !== user.id) {
            throw new common_1.ForbiddenException('Only the primary recruiter can invite teammates.');
        }
        const normalizedEmail = email.trim().toLowerCase();
        const { rows: existingUsers } = await this.database.query('SELECT id FROM users WHERE LOWER(email) = $1', [normalizedEmail]);
        if (existingUsers[0]) {
            throw new common_1.ConflictException('An account already exists for this email.');
        }
        const token = (0, node_crypto_1.randomBytes)(32).toString('hex');
        const tokenHash = (0, node_crypto_1.createHash)('sha256').update(token).digest('hex');
        const { rows } = await this.database.query(`INSERT INTO recruiter_invitations (company_id, email, token_hash, invited_by, expires_at)
       VALUES ($1, $2, $3, $4, NOW() + INTERVAL '7 days')
       ON CONFLICT (company_id, email) DO UPDATE
         SET token_hash = EXCLUDED.token_hash,
             invited_by = EXCLUDED.invited_by,
             expires_at = EXCLUDED.expires_at,
             created_at = NOW()
       RETURNING email, expires_at`, [company.id, normalizedEmail, tokenHash, user.id]);
        return { ...rows[0], token };
    }
    async findCompany(user) {
        const { rows } = await this.database.query(`SELECT c.id, c.name, c.owner_id
       FROM companies c
       WHERE c.owner_id = $1 OR EXISTS (
         SELECT 1 FROM recruiter_members rm WHERE rm.company_id = c.id AND rm.user_id = $1
       )
       ORDER BY (c.owner_id = $1) DESC
       LIMIT 1`, [user.id]);
        if (!rows[0])
            throw new common_1.NotFoundException('No recruiter company is associated with this account.');
        return rows[0];
    }
};
exports.TeamService = TeamService;
exports.TeamService = TeamService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], TeamService);
//# sourceMappingURL=team.service.js.map