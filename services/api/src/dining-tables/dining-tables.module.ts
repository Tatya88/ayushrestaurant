import { Module } from '@nestjs/common';

import { DiningTablesController } from './dining-tables.controller';
import { DiningTablesService } from './dining-tables.service';

@Module({
  controllers: [DiningTablesController],
  providers: [DiningTablesService],
  exports: [DiningTablesService],
})
export class DiningTablesModule {}