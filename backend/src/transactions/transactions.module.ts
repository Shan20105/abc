import { Module } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { PrismaService } from '../prisma.service';
import { BullModule } from '@nestjs/bullmq'; // <--- Import
import { ReportsProcessor } from './reports.processor';

@Module({
  imports: [
    // Register a specific queue named 'reports'
    BullModule.registerQueue({
      name: 'reports',
    }),
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService, PrismaService,ReportsProcessor],
  exports: [BullModule], // Export if needed elsewhere
})
export class TransactionsModule {}