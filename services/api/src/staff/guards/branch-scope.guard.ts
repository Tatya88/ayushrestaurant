import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '../../generated/prisma/client';

interface AuthMembership {
  restaurantId: string;
  branchId: string | null;
  role: string;
}

interface AuthUser {
  id: string;
  roles: string[];
  memberships: AuthMembership[];
}

@Injectable()
export class BranchScopeGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      user: AuthUser;
      query: Record<string, string>;
      body: Record<string, string>;
      params: Record<string, string>;
    }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (
      user.roles.includes(Role.PLATFORM_ADMIN) ||
      user.roles.includes(Role.ORGANIZATION_OWNER)
    ) {
      return true;
    }

    if (user.roles.includes(Role.BRANCH_MANAGER)) {
      const requestedBranchId =
        request.query?.['branchId'] ||
        request.body?.['branchId'] ||
        request.params?.['branchId'];

      const managerMembership = user.memberships.find(
        (m) => m.role === Role.BRANCH_MANAGER,
      );

      if (!managerMembership) {
        throw new ForbiddenException('No branch assignment found for this manager');
      }

      if (
        requestedBranchId &&
        requestedBranchId !== managerMembership.branchId
      ) {
        throw new ForbiddenException(
          'Branch managers can only access their assigned branch',
        );
      }

      return true;
    }

    throw new ForbiddenException('Insufficient role to access staff data');
  }
}
