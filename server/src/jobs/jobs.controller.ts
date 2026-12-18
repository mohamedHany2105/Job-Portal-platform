import { Body, Controller, Get, NotFoundException, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser } from '../auth/jwt.strategy';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateJobDto } from './jobs.dto';
import { JobsService } from './jobs.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  findAll(@Query() filters: Record<string, string>) {
    return this.jobs.findAll(filters);
  }

  @Get('manage')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('recruiter')
  findForRecruiter(@Req() request: AuthenticatedRequest) {
    return this.jobs.findForRecruiter(request.user);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('recruiter')
  create(@Body() input: CreateJobDto, @Req() request: AuthenticatedRequest) {
    return this.jobs.create(input, request.user);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const job = await this.jobs.findOne(id);
    if (!job) throw new NotFoundException('Job not found.');
    return job;
  }
}