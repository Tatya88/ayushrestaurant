import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

type KitchenStatus =
  | 'NEW'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'CANCELLED';

const NEXT_STATUS: Partial<Record<KitchenStatus, KitchenStatus>> = {
  NEW: 'PREPARING',
  PREPARING: 'READY',
  READY: 'SERVED',
};

const ORDER_STATUS: Record<
  'PREPARING' | 'READY' | 'SERVED',
  'PREPARING' | 'READY' | 'SERVED'
> = {
  PREPARING: 'PREPARING',
  READY: 'READY',
  SERVED: 'SERVED',
};

@Injectable()
export class KitchenService {
  constructor(private readonly prisma: PrismaService) {}

  private validateRestaurantId(restaurantId: string): void {
    if (!restaurantId || typeof restaurantId !== 'string') {
      throw new BadRequestException(
        'Restaurant ID is required.',
      );
    }
  }

  async findAll(
    restaurantId: string,
    branchId?: string,
    status?: string,
  ) {
    this.validateRestaurantId(restaurantId);

    const allowedStatuses: KitchenStatus[] = [
      'NEW',
      'PREPARING',
      'READY',
      'SERVED',
      'CANCELLED',
    ];

    if (
      status &&
      !allowedStatuses.includes(status as KitchenStatus)
    ) {
      throw new BadRequestException(
        'Invalid kitchen ticket status.',
      );
    }

    return this.prisma.kitchenTicket.findMany({
      where: {
        restaurantId,
        ...(branchId ? { branchId } : {}),
        ...(status
          ? { status: status as KitchenStatus }
          : {}),
      },
      include: {
        branch: {
          select: {
            id: true,
            name: true,
          },
        },
        order: {
          include: {
            table: true,
          },
        },
        items: {
          include: {
            orderItem: {
              include: {
                menuItem: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: 100,
    });
  }

  async findOne(
    ticketId: string,
    restaurantId: string,
  ) {
    this.validateRestaurantId(restaurantId);

    if (!ticketId) {
      throw new BadRequestException(
        'Kitchen ticket ID is required.',
      );
    }

    const ticket = await this.prisma.kitchenTicket.findFirst({
      where: {
        id: ticketId,
        restaurantId,
      },
      include: {
        branch: true,
        order: {
          include: {
            table: true,
          },
        },
        items: {
          include: {
            orderItem: {
              include: {
                menuItem: true,
              },
            },
          },
        },
      },
    });

    if (!ticket) {
      throw new NotFoundException(
        'Kitchen ticket not found.',
      );
    }

    return ticket;
  }

  async updateStatus(
    ticketId: string,
    restaurantId: string,
    requestedStatus: string,
  ) {
    this.validateRestaurantId(restaurantId);

    if (!ticketId) {
      throw new BadRequestException(
        'Kitchen ticket ID is required.',
      );
    }

    const validTargetStatuses = [
      'PREPARING',
      'READY',
      'SERVED',
    ] as const;

    if (
      !validTargetStatuses.includes(
        requestedStatus as (typeof validTargetStatuses)[number],
      )
    ) {
      throw new BadRequestException(
        'Target status must be PREPARING, READY or SERVED.',
      );
    }

    const nextStatus = requestedStatus as
      | 'PREPARING'
      | 'READY'
      | 'SERVED';

    return this.prisma.$transaction(async (tx) => {
      const ticket = await tx.kitchenTicket.findFirst({
        where: {
          id: ticketId,
          restaurantId,
        },
        select: {
          id: true,
          restaurantId: true,
          branchId: true,
          orderId: true,
          status: true,
        },
      });

      if (!ticket) {
        throw new NotFoundException(
          'Kitchen ticket not found.',
        );
      }

      const expectedStatus = NEXT_STATUS[ticket.status];

      if (expectedStatus !== nextStatus) {
        throw new BadRequestException(
          `Cannot change ticket from ${ticket.status} to ${nextStatus}.`,
        );
      }

      const updated = await tx.kitchenTicket.updateMany({
        where: {
          id: ticketId,
          restaurantId,
          status: ticket.status,
        },
        data: {
          status: nextStatus,
          ...(nextStatus === 'PREPARING'
            ? { startedAt: new Date() }
            : {}),
          ...(nextStatus === 'READY'
            ? { readyAt: new Date() }
            : {}),
          ...(nextStatus === 'SERVED'
            ? { servedAt: new Date() }
            : {}),
        },
      });

      if (updated.count !== 1) {
        throw new ConflictException(
          'Ticket status changed. Refresh and retry.',
        );
      }

      const orderUpdated = await tx.order.updateMany({
        where: {
          id: ticket.orderId,
          restaurantId: ticket.restaurantId,
          branchId: ticket.branchId,
        },
        data: {
          status: ORDER_STATUS[nextStatus],
        },
      });

      if (orderUpdated.count !== 1) {
        throw new ConflictException(
          'The linked order could not be updated.',
        );
      }

      return tx.kitchenTicket.findFirstOrThrow({
        where: {
          id: ticketId,
          restaurantId,
        },
        include: {
          order: true,
          items: {
            include: {
              orderItem: {
                include: {
                  menuItem: true,
                },
              },
            },
          },
        },
      });
    });
  }
}