import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma.service';

@Processor('reports')
export class ReportsProcessor extends WorkerHost {
  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    console.log(`[Job ${job.id}] 🔍 Scanning for transaction anomalies...`);

    // 1. Check for Critical Failures
    const failedCount = await this.prisma.transaction.count({
      where: { status: 'FAILED' }
    });

    // 2. Alert Logic (The Threshold)
    const CRITICAL_THRESHOLD = 5; // Low number for testing
    
    if (failedCount > CRITICAL_THRESHOLD) {
        await this.sendAlert(failedCount);
    } else {
        console.log(`[System] Failure rate normal (${failedCount}). No alert needed.`);
    }

    return { status: 'Checked', failures: failedCount };
  }

  // Simulate an Email/SMS Service
  async sendAlert(count: number) {
    console.log(`
    🚨🚨🚨 URGENT ALERT 🚨🚨🚨
    --------------------------
    To: dev-team@edviron.com
    Subject: High Failure Rate Detected
    Body: Warning! We detected ${count} failed transactions.
    Action: Please check the Developer Portal immediately.
    --------------------------
    `);
    
    // In production, you would use:
    // await mailerService.sendMail({ ... })
    // await twilioClient.messages.create({ ... })
  }
}