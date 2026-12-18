import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthUser } from '../auth/jwt.strategy';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateInvitationDto } from './team.dto';
import { TeamService } from './team.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('recruiter')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('recruiter')
export class TeamController {
  constructor(private readonly team: TeamService) {}

  @Get('team')
  getTeam(@Req() request: AuthenticatedRequest) {
    return this.team.getTeam(request.user);
  }

  @Post('invitations')
  createInvitation(@Body() input: CreateInvitationDto, @Req() request: AuthenticatedRequest) {
    return this.team.createInvitation(input.email, request.user);
  }
}
