import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DiningTablesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    restaurantId: string,
    branchId: string,
  ) {
    if (
      typeof restaurantId !== 'string' ||
      !restaurantId.trim()
    ) {
      throw new BadRequestException(
        'Restaurant ID is required.',
      );
    }

    if (
      typeof branchId !== 'string' ||
      !branchId.trim()
    ) {
      throw new BadRequestException(
        'Branch ID is required.',
      );
    }

    const branch = await this.prisma.branch.findFirst({
      where: {
        id: branchId,
        restaurantId,
        isActive: true,
        restaurant: {
          isActive: true,
        },
      },
      select: {
        id: true,
        name: true,
        code: true,
      },
    });

    if (!branch) {
      throw new NotFoundException(
        'Restaurant branch not found or inactive.',
      );
    }

    const tables = await this.prisma.diningTable.findMany({
      where: {
        restaurantId,
        branchId,
      },
      select: {
        id: true,
        name: true,
        capacity: true,
        status: true,
        branchId: true,
        restaurantId: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return {
      success: true,
      branch,
      count: tables.length,
      tables,
    };
  }
}