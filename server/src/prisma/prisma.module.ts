import { Global, Injectable, Module, OnApplicationShutdown } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnApplicationShutdown {
  readonly client = db;

  async checkConnection(): Promise<void> {
    await this.client.orm.public.User.select('id').first();
  }

  async onApplicationShutdown(): Promise<void> {
    await this.client.close();
  }
}

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
