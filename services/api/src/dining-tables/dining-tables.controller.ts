import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Query,
} from '@nestjs/common';

import { DiningTablesService } from './dining-tables.service';

@Controller('api/v1/dining-tables')
export class DiningTablesController {
  constructor(
    private readonly diningTablesService: DiningTablesService,
  ) {}

  private assertDevelopmentOnly(): void {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException(
        'Development endpoints are disabled in production.',
      );
    }
  }

  @Get()
  getTables(
    @Headers('x-restaurant-id') restaurantId: string,
    @Query('branchId') branchId: string,
  ) {
    this.assertDevelopmentOnly();

    return this.diningTablesService.findAll(
      restaurantId,
      branchId,
    );
  }
}