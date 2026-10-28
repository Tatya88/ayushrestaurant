import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('api/v1/orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  private assertDevelopmentOnly(): void {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException(
        'Development endpoints are disabled in production.',
      );
    }
  }

  @Post()
  create(@Body() body: Parameters<OrdersService['create']>[0]) {
    this.assertDevelopmentOnly();
    return this.ordersService.create(body);
  }

  @Get()
  findAll(
    @Headers('x-restaurant-id') restaurantId: string,
    @Query('branchId') branchId?: string,
  ) {
    this.assertDevelopmentOnly();
    return this.ordersService.findAll(restaurantId, branchId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Headers('x-restaurant-id') restaurantId: string,
  ) {
    this.assertDevelopmentOnly();
    return this.ordersService.findOne(id, restaurantId);
  }
}