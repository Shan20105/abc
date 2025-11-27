import { Controller, Get, Post, Param, Query } from '@nestjs/common';
import { TransactionsService } from 'src/transactions/transactions.service';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('schoolId') schoolId?: string,
    @Query('status') status?: string, // <--- New
    @Query('sort') sort?: 'asc' | 'desc', // <--- New
  ) {
    return this.transactionsService.findAll(+page, +limit, schoolId, status, sort);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactionsService.findOne(id);
  }
  @Get('stats') // <--- New Endpoint: /transactions/stats
  getStats() {
    return this.transactionsService.getStats();
  }
  @Post('export')
  exportReport() {
    return this.transactionsService.generateReport();
  }
}