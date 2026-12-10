import { IsEmail, IsEnum, IsOptional, IsString, IsUrl, IsUUID, MaxLength, MinLength } from 'class-validator';

export enum ApplicationStatus {
  Applied = 'Applied',
  UnderReview = 'Under Review',
  InterviewScheduled = 'Interview Scheduled',
  Accepted = 'Accepted',
  Rejected = 'Rejected',
}

export class CreateApplicationDto {
  @IsUUID()
  jobId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsUrl({ require_protocol: true })
  @MaxLength(2048)
  resumeUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  coverLetter?: string;
}

export class UpdateApplicationDto {
  @IsEnum(ApplicationStatus)
  status!: ApplicationStatus;
}