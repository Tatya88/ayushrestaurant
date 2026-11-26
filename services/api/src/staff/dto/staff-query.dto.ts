import { IsOptional, IsString, IsEnum } from 'class-validator';
import {
  StaffDepartment,
  EmploymentStatus,
  DutyStatus,
  Role,
} from '../../generated/prisma/client';

export class StaffQueryDto {
  @IsOptional()
  @IsString()
  restaurantId?: string;

  @IsOptional()
  @IsString()
  branchId?: string;

  @IsOptional()
  @IsEnum(StaffDepartment)
  department?: StaffDepartment;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  @IsEnum(EmploymentStatus)
  employmentStatus?: EmploymentStatus;

  @IsOptional()
  @IsEnum(DutyStatus)
  dutyStatus?: DutyStatus;

  @IsOptional()
  @IsString()
  search?: string;
}
