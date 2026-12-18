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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcryptjs_1 = require("bcryptjs");
const node_crypto_1 = require("node:crypto");
const database_service_1 = require("../database/database.service");
let AuthService = class AuthService {
    database;
    jwt;
    constructor(database, jwt) {
        this.database = database;
        this.jwt = jwt;
    }
    async register(input) {
        const passwordHash = await (0, bcryptjs_1.hash)(input.password, 12);
        try {
            const { rows } = await this.database.query(`INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, 'job_seeker')
         RETURNING id, full_name, email, role`, [input.fullName.trim(), input.email.trim(), passwordHash]);
            return this.issueToken(rows[0]);
        }
        catch (error) {
            if (error.code === '23505') {
                throw new common_1.ConflictException('An account with this email already exists.');
            }
            throw error;
        }
    }
    async login(input) {
        const { rows } = await this.database.query('SELECT id, full_name, email, role, password_hash FROM users WHERE email = $1', [input.email.trim()]);
        const user = rows[0];
        if (!user?.password_hash || !(await (0, bcryptjs_1.compare)(input.password, user.password_hash))) {
            throw new common_1.UnauthorizedException('Email or password is incorrect.');
        }
        return this.issueToken(user);
    }
    async acceptInvitation(input) {
        const passwordHash = await (0, bcryptjs_1.hash)(input.password, 12);
        const tokenHash = (0, node_crypto_1.createHash)('sha256').update(input.token).digest('hex');
        try {
            const user = await this.database.withTransaction(async (client) => {
                const { rows: invitations } = await client.query(`SELECT id, email, company_id
           FROM recruiter_invitations
           WHERE token_hash = $1 AND expires_at > NOW()
           FOR UPDATE`, [tokenHash]);
                const invitation = invitations[0];
                if (!invitation)
                    throw new common_1.NotFoundException('This invitation is invalid or has expired.');
                const { rows } = await client.query(`INSERT INTO users (full_name, email, password_hash, role)
           VALUES ($1, $2, $3, 'recruiter')
           RETURNING id, full_name, email, role`, [input.fullName.trim(), invitation.email, passwordHash]);
                await client.query(`INSERT INTO recruiter_members (user_id, company_id, invited_by)
           VALUES ($1, $2, (SELECT invited_by FROM recruiter_invitations WHERE id = $3))`, [rows[0].id, invitation.company_id, invitation.id]);
                await client.query('DELETE FROM recruiter_invitations WHERE id = $1', [invitation.id]);
                return rows[0];
            });
            return this.issueToken(user);
        }
        catch (error) {
            if (error.code === '23505') {
                throw new common_1.ConflictException('An account with this email already exists. Sign in with that account or use another email.');
            }
            throw error;
        }
    }
    issueToken(user) {
        const payload = { sub: user.id, email: user.email, role: user.role };
        const { password_hash: _passwordHash, ...safeUser } = user;
        return { accessToken: this.jwt.sign(payload), user: safeUser };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService, jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map