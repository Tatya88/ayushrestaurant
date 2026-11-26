import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role, DutyStatus } from '../generated/prisma/client';
import { StaffService } from './staff.service';
import type { RequestUser } from './staff.service';
import { BranchScopeGuard } from './guards/branch-scope.guard';
import { CreateStaffProfileDto } from './dto/create-staff-profile.dto';
import { UpdateStaffProfileDto } from './dto/update-staff-profile.dto';
import { StaffQueryDto } from './dto/staff-query.dto';
import { UpdateDutyStatusDto } from './dto/update-duty-status.dto';
import { TransferBranchDto } from './dto/transfer-branch.dto';

function requireIdempotencyKey(key: string | undefined): void {
  if (!key || key.trim().length === 0) {
    throw new BadRequestException(
      'Idempotency-Key header is required for this operation',
    );
  }
}

@Controller('api/v1/staff')
@UseGuards(JwtAuthGuard, RolesGuard, BranchScopeGuard)
@Roles(Role.PLATFORM_ADMIN, Role.ORGANIZATION_OWNER, Role.BRANCH_MANAGER)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  findAll(
    @CurrentUser() user: RequestUser,
    @Query() query: StaffQueryDto,
  ): Promise<unknown[]> {
    return this.staffService.findAll(user, query);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<unknown> {
    return this.staffService.findOne(id, user);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateStaffProfileDto,
    @CurrentUser() user: RequestUser,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ): Promise<unknown> {
    requireIdempotencyKey(idempotencyKey);
    return this.staffService.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateStaffProfileDto,
    @CurrentUser() user: RequestUser,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ): Promise<unknown> {
    requireIdempotencyKey(idempotencyKey);
    return this.staffService.update(id, dto, user);
  }

  @Patch(':id/duty')
  @HttpCode(HttpStatus.OK)
  updateDuty(
    @Param('id') id: string,
    @Body() dto: UpdateDutyStatusDto,
    @CurrentUser() user: RequestUser,
  ): Promise<{ dutyStatus: DutyStatus }> {
    return this.staffService.updateDutyStatus(id, dto.dutyStatus, user);
  }

  @Patch(':id/transfer')
  @Roles(Role.PLATFORM_ADMIN, Role.ORGANIZATION_OWNER)
  @HttpCode(HttpStatus.OK)
  transfer(
    @Param('id') id: string,
    @Body() dto: TransferBranchDto,
    @CurrentUser() user: RequestUser,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
  ): Promise<unknown> {
    requireIdempotencyKey(idempotencyKey);
    return this.staffService.transferBranch(id, dto, user);
  }

  @Delete(':id')
  @Roles(Role.PLATFORM_ADMIN, Role.ORGANIZATION_OWNER)
  @HttpCode(HttpStatus.OK)
  softDelete(
    @Param('id') id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<{ message: string }> {
    return this.staffService.softDelete(id, user);
  }
}
