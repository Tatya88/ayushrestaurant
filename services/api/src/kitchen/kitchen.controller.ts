import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Patch,
  Query,
} from '@nestjs/common';

import { KitchenService } from './kitchen.service';

@Controller('api/v1/kitchen/tickets')
export class KitchenController {
  constructor(
    private readonly kitchenService: KitchenService,
  ) {}

  private assertDevelopmentOnly(): void {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException(
        'Development endpoints are disabled in production.',
      );
    }
  }

  @Get()
  findAll(
    @Headers('x-restaurant-id') restaurantId: string,
    @Query('branchId') branchId?: string,
    @Query('status') status?: string,
  ) {
    this.assertDevelopmentOnly();

    return this.kitchenService.findAll(
      restaurantId,
      branchId,
      status,
    );
  }

  @Get(':id')
  findOne(
    @Param('id') ticketId: string,
    @Headers('x-restaurant-id') restaurantId: string,
  ) {
    this.assertDevelopmentOnly();

    return this.kitchenService.findOne(
      ticketId,
      restaurantId,
    );
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') ticketId: string,
    @Headers('x-restaurant-id') restaurantId: string,
    @Body() body: { status?: string },
  ) {
    this.assertDevelopmentOnly();

    if (
      !body ||
      typeof body.status !== 'string'
    ) {
      throw new BadRequestException(
        'A valid status is required.',
      );
    }

    return this.kitchenService.updateStatus(
      ticketId,
      restaurantId,
      body.status,
    );
  }
}