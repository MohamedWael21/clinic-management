import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.module.js';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<{ status: 'ok'; database: 'connected' }> {
    await this.prisma.checkConnection();

    return { status: 'ok', database: 'connected' };
  }
}
