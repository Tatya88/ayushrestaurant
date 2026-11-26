import { Module } from '@nestjs/common';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';
import { KitchenModule } from './kitchen/kitchen.module';
import { MenuModule } from './menu/menu.module';
import { DiningTablesModule } from './dining-tables/dining-tables.module';
import { BillingModule } from './billing/billing.module';
import { SalesReportsModule } from './sales-reports/sales-reports.module';
import { StaffModule } from './staff/staff.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    OrdersModule,
    KitchenModule,
    MenuModule,
    DiningTablesModule,
    BillingModule,
    SalesReportsModule,
    StaffModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
