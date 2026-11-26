import { IsEnum } from 'class-validator';
import { DutyStatus } from '../../generated/prisma/client';

export class UpdateDutyStatusDto {
  @IsEnum(DutyStatus)
  dutyStatus: DutyStatus;
}
