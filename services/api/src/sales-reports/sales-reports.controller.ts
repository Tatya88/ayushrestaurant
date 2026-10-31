import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Query,
  Res,
} from '@nestjs/common';

import type { Response } from 'express';

import { SalesReportsService } from './sales-reports.service';

@Controller('api/v1/reports/sales')
export class SalesReportsController {
  constructor(
    private readonly salesReportsService: SalesReportsService,
  ) {}

  private developmentOnly(): void {
    if (process.env.NODE_ENV === 'production') {
      throw new ForbiddenException(
        'Development sales reports are disabled in production.',
      );
    }
  }

  @Get()
  async getReport(
    @Headers('x-restaurant-id') restaurantId: string,
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<object> {
    this.developmentOnly();

    return this.salesReportsService.getSalesReport({
      restaurantId,
      branchId,
      from,
      to,
    });
  }

  @Get('export.csv')
  async downloadCsv(
    @Headers('x-restaurant-id') restaurantId: string,
    @Res() response: Response,
    @Query('branchId') branchId?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ): Promise<void> {
    this.developmentOnly();

    const csv = await this.salesReportsService.getSalesCsv({
      restaurantId,
      branchId,
      from,
      to,
    });

    response.setHeader(
      'Content-Type',
      'text/csv; charset=utf-8',
    );

    response.setHeader(
      'Content-Disposition',
      'attachment; filename="restaurant-sales-report.csv"',
    );

    response.setHeader(
      'Cache-Control',
      'no-store',
    );

    response.status(200).send(csv);
  }
}