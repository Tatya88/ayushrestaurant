import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    restaurantId: string,
    branchId?: string,
    categoryId?: string,
  ) {
    if (
      typeof restaurantId !== 'string' ||
      !restaurantId.trim()
    ) {
      throw new BadRequestException(
        'Restaurant ID is required.',
      );
    }

    const restaurant = await this.prisma.restaurant.findFirst({
      where: {
        id: restaurantId,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
      },
    });

    if (!restaurant) {
      throw new NotFoundException(
        'Restaurant not found or inactive.',
      );
    }

    // Menu items currently belong to a restaurant.
    // Branch-specific menu availability is not yet modeled.
    if (branchId) {
      const branch = await this.prisma.branch.findFirst({
        where: {
          id: branchId,
          restaurantId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (!branch) {
        throw new NotFoundException(
          'Branch not found in this restaurant.',
        );
      }
    }

    if (categoryId) {
      const category = await this.prisma.menuCategory.findFirst({
        where: {
          id: categoryId,
          restaurantId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (!category) {
        throw new NotFoundException(
          'Menu category not found.',
        );
      }
    }

    const items = await this.prisma.menuItem.findMany({
      where: {
        restaurantId,
        isAvailable: true,
        ...(categoryId ? { categoryId } : {}),
        category: {
          isActive: true,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        isAvailable: true,
        isVegetarian: true,
        categoryId: true,
        category: {
          select: {
            id: true,
            name: true,
            sortOrder: true,
          },
        },
      },
      orderBy: [
        {
          category: {
            sortOrder: 'asc',
          },
        },
        {
          name: 'asc',
        },
      ],
    });

    return {
      success: true,
      restaurant,
      count: items.length,
      items: items.map((item) => ({
        ...item,
        price: item.price.toString(),
      })),
    };
  }

  async findCategories(restaurantId: string) {
    if (
      typeof restaurantId !== 'string' ||
      !restaurantId.trim()
    ) {
      throw new BadRequestException(
        'Restaurant ID is required.',
      );
    }

    const categories = await this.prisma.menuCategory.findMany({
      where: {
        restaurantId,
        isActive: true,
        restaurant: {
          isActive: true,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        sortOrder: true,
      },
      orderBy: {
        sortOrder: 'asc',
      },
    });

    return {
      success: true,
      count: categories.length,
      categories,
    };
  }
}