import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { Prisma } from '@prisma/client';
import { InjectQueue } from '@nestjs/bullmq'; // <--- Import
import { Queue } from 'bullmq'; // <--- Import

@Injectable()
export class TransactionsService {
  constructor(private prisma: PrismaService,@InjectQueue('reports') private reportsQueue: Queue) {}

  // Update the findAll signature
  async findAll(
    page: number = 1, 
    limit: number = 10, 
    schoolId?: string, 
    status?: string,    // <--- New
    sort: 'asc' | 'desc' = 'desc' // <--- New
  ) {
    const skip = (page - 1) * limit;

    // Build the dynamic WHERE clause
    const where: Prisma.TransactionWhereInput = {};
    
    if (schoolId) {
      where.bill = { student: { schoolId } };
    }
    if (status && status !== 'ALL') { // Filter by status if provided
      where.status = status as any;
    }

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        skip,
        take: limit,
        where,
        include: { bill: { include: { student: true } } },
        orderBy: { createdAt: sort } // <--- Dynamic Sort
      }),
      this.prisma.transaction.count({ where })
    ]);

    return { data, meta: { total, page, lastPage: Math.ceil(total / limit) } };
  }
  // Add this inside TransactionsService class
  async getStats() {
    // 1. Calculate Total Collected (Sum of SUCCESS transactions)
    const collected = await this.prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: 'SUCCESS' }
    });

    // 2. Calculate Pending Bills (Sum of bills with PENDING status)
    const pending = await this.prisma.feeBill.aggregate({
      _sum: { amount: true },
      where: { status: 'PENDING' }
    });

    // 3. Count Failed Transactions (For the Alert System)
    const failedCount = await this.prisma.transaction.count({
      where: { status: 'FAILED' }
    });

    return {
      totalCollected: collected._sum.amount || 0,
      totalPending: pending._sum.amount || 0,
      failedTx: failedCount
    };
  }

  findOne(id: string) {
    return this.prisma.transaction.findUnique({
      where: { id },
      include: { bill: { include: { student: true } } }
    });
  }
  async generateReport() {
    // Add a job to the queue
    const job = await this.reportsQueue.add('export-failed-tx', {
      userId: 'admin-1',
      timestamp: new Date()
    });
    
    return { 
      message: 'Report generation started', 
      jobId: job.id, 
      status: 'queued' 
    };
  }
}