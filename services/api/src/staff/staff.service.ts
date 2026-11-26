import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  Role,
  DutyStatus,
  EmploymentStatus,
  Prisma,
} from '../generated/prisma/client';
import { CreateStaffProfileDto } from './dto/create-staff-profile.dto';
import { UpdateStaffProfileDto } from './dto/update-staff-profile.dto';
import { StaffQueryDto } from './dto/staff-query.dto';
import { TransferBranchDto } from './dto/transfer-branch.dto';
import * as bcrypt from 'bcrypt';

interface AuthMembership {
  restaurantId: string;
  branchId: string | null;
  role: string;
}

export interface RequestUser {
  id: string;
  roles: string[];
  memberships: AuthMembership[];
}

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  private getManagerBranchId(user: RequestUser): string | null {
    return (
      user.memberships.find((m) => m.role === Role.BRANCH_MANAGER)
        ?.branchId ?? null
    );
  }

  private getOwnerRestaurantId(user: RequestUser): string | null {
    return (
      user.memberships.find((m) => m.role === Role.ORGANIZATION_OWNER)
        ?.restaurantId ?? null
    );
  }

  private isAdmin(user: RequestUser): boolean {
    return user.roles.includes(Role.PLATFORM_ADMIN);
  }

  private isOwner(user: RequestUser): boolean {
    return user.roles.includes(Role.ORGANIZATION_OWNER);
  }

  private isManager(user: RequestUser): boolean {
    return (
      user.roles.includes(Role.BRANCH_MANAGER) &&
      !this.isAdmin(user) &&
      !this.isOwner(user)
    );
  }

  async findAll(user: RequestUser, query: StaffQueryDto): Promise<unknown[]> {
    const where: Prisma.UserBranchMembershipWhereInput = {};

    if (this.isAdmin(user)) {
      if (query.restaurantId) where.restaurantId = query.restaurantId;
      if (query.branchId) where.branchId = query.branchId;
    } else if (this.isOwner(user)) {
      const ownerRestaurantId = this.getOwnerRestaurantId(user);
      if (!ownerRestaurantId) {
        throw new ForbiddenException('No restaurant associated with this owner account');
      }
      where.restaurantId = query.restaurantId || ownerRestaurantId;
      if (query.branchId) where.branchId = query.branchId;
    } else if (this.isManager(user)) {
      const managerBranchId = this.getManagerBranchId(user);
      if (!managerBranchId) {
        throw new ForbiddenException('No branch associated with this manager account');
      }
      where.branchId = managerBranchId;
    } else {
      throw new ForbiddenException('Insufficient permissions to list staff');
    }

    if (query.role) where.role = query.role;

    const memberships = await this.prisma.userBranchMembership.findMany({
      where,
      include: {
        user: {
          include: {
            staffProfile: true,
            memberships: {
              include: {
                restaurant: { select: { id: true, name: true } },
                branch: { select: { id: true, name: true } },
              },
            },
          },
        },
        restaurant: { select: { id: true, name: true } },
        branch: { select: { id: true, name: true } },
      },
    });

    const seen = new Set<string>();
    const result: unknown[] = [];

    for (const m of memberships) {
      if (seen.has(m.userId)) continue;
      seen.add(m.userId);

      const profile = m.user.staffProfile;
      if (!profile) continue;

      if (query.department && profile.department !== query.department) continue;
      if (query.employmentStatus && profile.employmentStatus !== query.employmentStatus) continue;
      if (query.dutyStatus && profile.dutyStatus !== query.dutyStatus) continue;
      if (query.search) {
        const q = query.search.toLowerCase();
        const matches =
          profile.fullName.toLowerCase().includes(q) ||
          profile.employeeCode.toLowerCase().includes(q) ||
          (profile.designation ?? '').toLowerCase().includes(q) ||
          m.user.email.toLowerCase().includes(q);
        if (!matches) continue;
      }

      const safeProfile = this.isManager(user)
        ? {
            id: profile.id,
            userId: profile.userId,
            fullName: profile.fullName,
            avatarUrl: profile.avatarUrl,
            phone: profile.phone,
            emergencyContactName: profile.emergencyContactName,
            emergencyContactPhone: profile.emergencyContactPhone,
            dateOfBirth: profile.dateOfBirth,
            governmentIdType: profile.governmentIdType,
            governmentIdNumber: profile.governmentIdNumber,
            documentUrl: profile.documentUrl,
            employeeCode: profile.employeeCode,
            department: profile.department,
            designation: profile.designation,
            dateOfJoining: profile.dateOfJoining,
            employmentStatus: profile.employmentStatus,
            dutyStatus: profile.dutyStatus,
            assignedShift: profile.assignedShift,
            weeklyOffDay: profile.weeklyOffDay,
            notes: profile.notes,
            createdAt: profile.createdAt,
            updatedAt: profile.updatedAt,
          }
        : profile;

      result.push({
        userId: m.userId,
        email: m.user.email,
        firstName: m.user.firstName,
        lastName: m.user.lastName,
        isActive: m.user.isActive,
        restaurant: m.restaurant,
        branch: m.branch,
        role: m.role,
        memberships: m.user.memberships,
        staffProfile: safeProfile,
      });
    }

    return result;
  }

  async findOne(id: string, user: RequestUser): Promise<unknown> {
    const targetUser = await this.prisma.user.findUnique({
      where: { id },
      include: {
        staffProfile: true,
        memberships: {
          include: {
            restaurant: { select: { id: true, name: true } },
            branch: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!targetUser || !targetUser.staffProfile) {
      throw new NotFoundException(`Staff member with userId ${id} not found`);
    }

    if (this.isManager(user)) {
      const managerBranchId = this.getManagerBranchId(user);
      const isMemberOfBranch = targetUser.memberships.some(
        (m) => m.branchId === managerBranchId,
      );
      if (!isMemberOfBranch) {
        throw new ForbiddenException('This staff member is not in your branch');
      }
    } else if (this.isOwner(user)) {
      const ownerRestaurantId = this.getOwnerRestaurantId(user);
      const isMemberOfRestaurant = targetUser.memberships.some(
        (m) => m.restaurantId === ownerRestaurantId,
      );
      if (!isMemberOfRestaurant) {
        throw new ForbiddenException('This staff member is not in your restaurant');
      }
    }

    const { staffProfile } = targetUser;

    const safeProfile = this.isManager(user)
      ? {
          id: staffProfile.id,
          userId: staffProfile.userId,
          fullName: staffProfile.fullName,
          avatarUrl: staffProfile.avatarUrl,
          phone: staffProfile.phone,
          emergencyContactName: staffProfile.emergencyContactName,
          emergencyContactPhone: staffProfile.emergencyContactPhone,
          dateOfBirth: staffProfile.dateOfBirth,
          governmentIdType: staffProfile.governmentIdType,
          governmentIdNumber: staffProfile.governmentIdNumber,
          documentUrl: staffProfile.documentUrl,
          employeeCode: staffProfile.employeeCode,
          department: staffProfile.department,
          designation: staffProfile.designation,
          dateOfJoining: staffProfile.dateOfJoining,
          employmentStatus: staffProfile.employmentStatus,
          dutyStatus: staffProfile.dutyStatus,
          assignedShift: staffProfile.assignedShift,
          weeklyOffDay: staffProfile.weeklyOffDay,
          notes: staffProfile.notes,
          createdAt: staffProfile.createdAt,
          updatedAt: staffProfile.updatedAt,
        }
      : staffProfile;

    return {
      userId: targetUser.id,
      email: targetUser.email,
      firstName: targetUser.firstName,
      lastName: targetUser.lastName,
      isActive: targetUser.isActive,
      memberships: targetUser.memberships,
      staffProfile: safeProfile,
    };
  }

  async create(dto: CreateStaffProfileDto, user: RequestUser): Promise<unknown> {
    if (this.isManager(user)) {
      const restrictedRoles: Role[] = [
        Role.PLATFORM_ADMIN,
        Role.ORGANIZATION_OWNER,
        Role.BRANCH_MANAGER,
      ];
      if (restrictedRoles.includes(dto.role)) {
        throw new ForbiddenException(
          'Branch managers cannot create admin, owner, or manager accounts',
        );
      }

      const managerBranchId = this.getManagerBranchId(user);
      if (dto.branchId && dto.branchId !== managerBranchId) {
        throw new ForbiddenException('Branch managers can only add staff to their own branch');
      }

      if (dto.baseSalaryPaise !== undefined) {
        throw new ForbiddenException('Branch managers cannot set salary information');
      }
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException(`User with email ${dto.email} already exists`);
    }

    const existingCode = await this.prisma.staffProfile.findUnique({
      where: { employeeCode: dto.employeeCode },
    });
    if (existingCode) {
      throw new ConflictException(`Employee code ${dto.employeeCode} is already in use`);
    }

    const tempPassword = `Ebiz@${Math.random().toString(36).slice(2, 10)}`;
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const result = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          firstName: dto.firstName ?? dto.fullName.split(' ')[0],
          lastName: dto.lastName ?? ((dto.fullName.split(' ').slice(1).join(' ')) || '-'),
          phone: dto.phone,
          isActive: true,
        },
      });

      await tx.userBranchMembership.create({
        data: {
          userId: newUser.id,
          restaurantId: dto.restaurantId,
          branchId: dto.branchId ?? null,
          role: dto.role,
        },
      });

      const staffProfile = await tx.staffProfile.create({
        data: {
          userId: newUser.id,
          fullName: dto.fullName,
          avatarUrl: dto.avatarUrl,
          phone: dto.phone,
          emergencyContactName: dto.emergencyContactName,
          emergencyContactPhone: dto.emergencyContactPhone,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
          governmentIdType: dto.governmentIdType,
          governmentIdNumber: dto.governmentIdNumber,
          documentUrl: dto.documentUrl,
          employeeCode: dto.employeeCode,
          department: dto.department,
          designation: dto.designation,
          dateOfJoining: dto.dateOfJoining ? new Date(dto.dateOfJoining) : new Date(),
          employmentStatus: dto.employmentStatus ?? EmploymentStatus.ACTIVE,
          dutyStatus: dto.dutyStatus ?? DutyStatus.OFF_DUTY,
          assignedShift: dto.assignedShift,
          weeklyOffDay: dto.weeklyOffDay,
          baseSalaryPaise: dto.baseSalaryPaise ?? 0,
          bankAccountNumber: dto.bankAccountNumber,
          ifscCode: dto.ifscCode,
          notes: dto.notes,
        },
      });

      return { user: newUser, staffProfile };
    });

    return {
      userId: result.user.id,
      email: result.user.email,
      staffProfile: result.staffProfile,
      temporaryPassword: tempPassword,
    };
  }

  async update(
    id: string,
    dto: UpdateStaffProfileDto,
    user: RequestUser,
  ): Promise<unknown> {
    const targetUser = await this.prisma.user.findUnique({
      where: { id },
      include: {
        staffProfile: true,
        memberships: { select: { branchId: true, restaurantId: true, role: true } },
      },
    });

    if (!targetUser || !targetUser.staffProfile) {
      throw new NotFoundException(`Staff member ${id} not found`);
    }

    if (this.isManager(user)) {
      const managerBranchId = this.getManagerBranchId(user);
      const isMember = targetUser.memberships.some(
        (m) => m.branchId === managerBranchId,
      );
      if (!isMember) {
        throw new ForbiddenException('This staff member is not in your branch');
      }

      if (
        dto.baseSalaryPaise !== undefined ||
        dto.bankAccountNumber !== undefined ||
        dto.ifscCode !== undefined
      ) {
        throw new ForbiddenException(
          'Branch managers cannot modify compensation or bank information',
        );
      }

      const restrictedRoles: Role[] = [
        Role.PLATFORM_ADMIN,
        Role.ORGANIZATION_OWNER,
        Role.BRANCH_MANAGER,
      ];
      if (dto.role && restrictedRoles.includes(dto.role)) {
        throw new ForbiddenException('Branch managers cannot promote to admin or manager roles');
      }
    }

    const profileUpdate: Prisma.StaffProfileUpdateInput = {};
    if (dto.fullName !== undefined) profileUpdate.fullName = dto.fullName;
    if (dto.avatarUrl !== undefined) profileUpdate.avatarUrl = dto.avatarUrl;
    if (dto.phone !== undefined) profileUpdate.phone = dto.phone;
    if (dto.emergencyContactName !== undefined) profileUpdate.emergencyContactName = dto.emergencyContactName;
    if (dto.emergencyContactPhone !== undefined) profileUpdate.emergencyContactPhone = dto.emergencyContactPhone;
    if (dto.dateOfBirth !== undefined) profileUpdate.dateOfBirth = new Date(dto.dateOfBirth);
    if (dto.governmentIdType !== undefined) profileUpdate.governmentIdType = dto.governmentIdType;
    if (dto.governmentIdNumber !== undefined) profileUpdate.governmentIdNumber = dto.governmentIdNumber;
    if (dto.documentUrl !== undefined) profileUpdate.documentUrl = dto.documentUrl;
    if (dto.department !== undefined) profileUpdate.department = dto.department;
    if (dto.designation !== undefined) profileUpdate.designation = dto.designation;
    if (dto.dateOfJoining !== undefined) profileUpdate.dateOfJoining = new Date(dto.dateOfJoining);
    if (dto.employmentStatus !== undefined) profileUpdate.employmentStatus = dto.employmentStatus;
    if (dto.dutyStatus !== undefined) profileUpdate.dutyStatus = dto.dutyStatus;
    if (dto.assignedShift !== undefined) profileUpdate.assignedShift = dto.assignedShift;
    if (dto.weeklyOffDay !== undefined) profileUpdate.weeklyOffDay = dto.weeklyOffDay;
    if (dto.baseSalaryPaise !== undefined) profileUpdate.baseSalaryPaise = dto.baseSalaryPaise;
    if (dto.bankAccountNumber !== undefined) profileUpdate.bankAccountNumber = dto.bankAccountNumber;
    if (dto.ifscCode !== undefined) profileUpdate.ifscCode = dto.ifscCode;
    if (dto.notes !== undefined) profileUpdate.notes = dto.notes;

    const updated = await this.prisma.staffProfile.update({
      where: { userId: id },
      data: profileUpdate,
    });

    if (dto.firstName || dto.lastName) {
      await this.prisma.user.update({
        where: { id },
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
      });
    }

    return updated;
  }

  async updateDutyStatus(
    id: string,
    dutyStatus: DutyStatus,
    user: RequestUser,
  ): Promise<{ dutyStatus: DutyStatus }> {
    const targetUser = await this.prisma.user.findUnique({
      where: { id },
      include: {
        staffProfile: true,
        memberships: { select: { branchId: true } },
      },
    });

    if (!targetUser || !targetUser.staffProfile) {
      throw new NotFoundException(`Staff member ${id} not found`);
    }

    if (this.isManager(user)) {
      const managerBranchId = this.getManagerBranchId(user);
      const isMember = targetUser.memberships.some(
        (m) => m.branchId === managerBranchId,
      );
      if (!isMember) {
        throw new ForbiddenException('This staff member is not in your branch');
      }
    }

    const updated = await this.prisma.staffProfile.update({
      where: { userId: id },
      data: { dutyStatus },
      select: { dutyStatus: true },
    });

    return updated;
  }

  async transferBranch(
    id: string,
    dto: TransferBranchDto,
    user: RequestUser,
  ): Promise<unknown> {
    if (this.isManager(user)) {
      throw new ForbiddenException('Branch managers cannot transfer staff between branches');
    }

    if (this.isOwner(user)) {
      const ownerRestaurantId = this.getOwnerRestaurantId(user);
      if (dto.restaurantId !== ownerRestaurantId) {
        throw new ForbiddenException('Owners can only transfer staff within their restaurant');
      }
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { id },
      include: { memberships: true },
    });

    if (!targetUser) {
      throw new NotFoundException(`Staff member ${id} not found`);
    }

    const existingMembership = targetUser.memberships[0];
    if (!existingMembership) {
      throw new BadRequestException('Staff member has no branch membership to transfer');
    }

    const updated = await this.prisma.userBranchMembership.update({
      where: { id: existingMembership.id },
      data: {
        branchId: dto.branchId,
        restaurantId: dto.restaurantId,
      },
      include: {
        branch: { select: { id: true, name: true } },
        restaurant: { select: { id: true, name: true } },
      },
    });

    return updated;
  }

  async softDelete(id: string, user: RequestUser): Promise<{ message: string }> {
    if (this.isManager(user)) {
      throw new ForbiddenException('Branch managers cannot terminate staff accounts');
    }

    if (this.isOwner(user)) {
      const ownerRestaurantId = this.getOwnerRestaurantId(user);
      const targetUser = await this.prisma.user.findUnique({
        where: { id },
        include: { memberships: { select: { restaurantId: true } } },
      });
      const isMember = targetUser?.memberships.some(
        (m) => m.restaurantId === ownerRestaurantId,
      );
      if (!isMember) {
        throw new ForbiddenException('You can only terminate staff in your own restaurant');
      }
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.staffProfile.update({
        where: { userId: id },
        data: { employmentStatus: EmploymentStatus.TERMINATED, dutyStatus: DutyStatus.OFF_DUTY },
      });
      await tx.user.update({
        where: { id },
        data: { isActive: false },
      });
    });

    return { message: 'Staff member has been terminated successfully' };
  }
}
