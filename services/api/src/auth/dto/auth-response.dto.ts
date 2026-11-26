import { Role } from '../../generated/prisma/client';

export interface UserBranchMembershipDto {
  id: string;
  restaurantId: string;
  restaurantName?: string;
  branchId?: string | null;
  branchName?: string | null;
  role: Role;
}

export interface AuthUserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  roles: Role[];
  memberships: UserBranchMembershipDto[];
}

export class AuthResponseDto {
  accessToken!: string;
  refreshToken!: string;
  user!: AuthUserDto;
}
