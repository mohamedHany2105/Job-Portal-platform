import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

const employmentTypes = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];
const workplaceTypes = ['Remote', 'Hybrid', 'On-site'];
const experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Lead'];

export class CreateJobDto {
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  title!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  category!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(160)
  location!: string;

  @IsIn(workplaceTypes)
  workplaceType!: string;

  @IsIn(employmentTypes)
  employmentType!: string;

  @IsIn(experienceLevels)
  experienceLevel!: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000000)
  salaryMin?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10000000)
  salaryMax?: number;

  @IsString()
  @MinLength(20)
  @MaxLength(10000)
  description!: string;

  @IsArray()
  @IsString({ each: true })
  requirements!: string[];

  @IsArray()
  @IsString({ each: true })
  benefits!: string[];
}
