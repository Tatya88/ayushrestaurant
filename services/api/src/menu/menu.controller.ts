import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Query,
} from '@nestjs/common';

import { MenuService } from './menu.service';

@Controller('api/v1/menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  private assertDevelopmentOnly(): void {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException(
        'Development endpoints are disabled in production.',
      );
    }
  }

  @Get('items')
  getItems(
    @Headers('x-restaurant-id') restaurantId: string,
    @Query('branchId') branchId?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    this.assertDevelopmentOnly();

    return this.menuService.findAll(
      restaurantId,
      branchId,
      categoryId,
    );
  }

  @Get('categories')
  getCategories(
    @Headers('x-restaurant-id') restaurantId: string,
  ) {
    this.assertDevelopmentOnly();

    return this.menuService.findCategories(restaurantId);
  }
}