import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

interface CreateOrderInput {
  restaurantId: string;
  branchId: string;
  tableId: string;
  items: Array<{
    menuItemId: string;
    quantity: number;
  }>;
  notes?: string;
}

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateOrderInput) {
    if (
      !input ||
      typeof input.restaurantId !== 'string' ||
      typeof input.branchId !== 'string' ||
      typeof input.tableId !== 'string'
    ) {
      throw new BadRequestException(
        'Restaurant, branch and table are required.',
      );
    }

    if (!Array.isArray(input.items) || input.items.length === 0) {
      throw new BadRequestException(
        'At least one food item is required.',
      );
    }

    if (
      input.items.some(
        (item) =>
          !item ||
          typeof item.menuItemId !== 'string' ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0 ||
          item.quantity > 100,
      )
    ) {
      throw new BadRequestException('Invalid food item or quantity.');
    }

    const itemIds = input.items.map((item) => item.menuItemId);

    if (new Set(itemIds).size !== itemIds.length) {
      throw new BadRequestException(
        'Duplicate menu items must be combined before submission.',
      );
    }

    const branch = await this.prisma.branch.findFirst({
      where: {
        id: input.branchId,
        restaurantId: input.restaurantId,
        isActive: true,
        restaurant: { isActive: true },
      },
    });

    if (!branch) {
      throw new NotFoundException('Restaurant branch not found.');
    }

    const diningTable = await this.prisma.diningTable.findFirst({
      where: {
        id: input.tableId,
        branchId: input.branchId,
        restaurantId: input.restaurantId,
      },
    });

    if (!diningTable) {
      throw new NotFoundException('Dining table not found.');
    }

    const menuItems = await this.prisma.menuItem.findMany({
      where: {
        id: { in: itemIds },
        restaurantId: input.restaurantId,
        isAvailable: true,
        category: { isActive: true },
      },
    });

    if (menuItems.length !== itemIds.length) {
      throw new BadRequestException(
        'One or more menu items are unavailable.',
      );
    }

    const priceMap = new Map(
      menuItems.map((item) => [
        item.id,
        Math.round(Number(item.price) * 100),
      ]),
    );

    const calculatedItems = input.items.map((item) => {
      const priceInPaise = priceMap.get(item.menuItemId);

      if (
        priceInPaise === undefined ||
        !Number.isSafeInteger(priceInPaise) ||
        priceInPaise < 0
      ) {
        throw new BadRequestException('Invalid menu price.');
      }

      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice: (priceInPaise / 100).toFixed(2),
        lineTotal: (
          (priceInPaise * item.quantity) /
          100
        ).toFixed(2),
      };
    });

    const totalPaise = calculatedItems.reduce(
      (sum, item) =>
        sum + Math.round(Number(item.lineTotal) * 100),
      0,
    );

    if (!Number.isSafeInteger(totalPaise)) {
      throw new BadRequestException('Order amount is too large.');
    }

    const amount = (totalPaise / 100).toFixed(2);

    const orderNumber = `ORD-${randomUUID()}`;
    const ticketNumber = `KOT-${randomUUID()}`;

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          restaurantId: input.restaurantId,
          branchId: input.branchId,
          tableId: input.tableId,
          orderNumber,
          orderType: 'DINE_IN',
          status: 'CONFIRMED',
          subtotal: amount,
          totalAmount: amount,
          notes: input.notes,
          items: {
            create: calculatedItems,
          },
        },
        include: {
          items: true,
        },
      });

      const ticket = await tx.kitchenTicket.create({
        data: {
          restaurantId: input.restaurantId,
          branchId: input.branchId,
          orderId: order.id,
          ticketNumber,
          status: 'NEW',
          items: {
            create: order.items.map((item) => ({
              orderItemId: item.id,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      return {
        success: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        ticketId: ticket.id,
        ticketNumber: ticket.ticketNumber,
        totalAmount: order.totalAmount.toString(),
        orderStatus: order.status,
        kitchenStatus: ticket.status,
      };
    });
  }

  async findAll(restaurantId: string, branchId?: string) {
    if (!restaurantId) {
      throw new BadRequestException('Restaurant ID is required.');
    }

    return this.prisma.order.findMany({
      where: {
        restaurantId,
        ...(branchId ? { branchId } : {}),
      },
      include: {
        table: true,
        items: {
          include: {
            menuItem: true,
          },
        },
        kitchenTicket: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 100,
    });
  }

  async findOne(id: string, restaurantId: string) {
    if (!id || !restaurantId) {
      throw new BadRequestException(
        'Order ID and restaurant ID are required.',
      );
    }

    const order = await this.prisma.order.findFirst({
      where: {
        id,
        restaurantId,
      },
      include: {
        table: true,
        items: {
          include: {
            menuItem: true,
          },
        },
        kitchenTicket: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found.');
    }

    return order;
  }
}