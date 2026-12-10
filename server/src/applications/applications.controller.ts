import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateApplicationDto, UpdateApplicationDto } from './application.dto';
import { ApplicationsService } from './applications.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applications: ApplicationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() input: CreateApplicationDto, @Req() request: AuthenticatedRequest) {
    return this.applications.create(input, request.user);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() request: AuthenticatedRequest) {
    return this.applications.findMine(request.user);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('recruiter')
  findForRecruiter(@Req() request: AuthenticatedRequest) {
    return this.applications.findForRecruiter(request.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('recruiter')
  updateStatus(
    @Param('id') id: string,
    @Body() input: UpdateApplicationDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.applications.updateStatus(id, input.status, request.user);
  }
}