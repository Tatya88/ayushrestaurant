import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { OrdersModule } from './orders/orders.module';
import { KitchenModule } from './kitchen/kitchen.module';
import { MenuModule } from './menu/menu.module';
import { DiningTablesModule } from './dining-tables/dining-tables.module';
import { BillingModule } from './billing/billing.module';
import { SalesReportsModule } from './sales-reports/sales-reports.module';

@Module({
  imports: [
    PrismaModule,
    OrdersModule,
    KitchenModule,
    MenuModule,
    DiningTablesModule,
    BillingModule,
    SalesReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}