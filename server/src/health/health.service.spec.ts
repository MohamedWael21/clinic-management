import { Test } from '@nestjs/testing';
import { HealthService } from './health.service.js';
import { PrismaService } from '../prisma/prisma.module.js';

describe('HealthService', () => {
  it('reports healthy only after the database check succeeds', async () => {
    const checkConnection = vi.fn<() => Promise<void>>().mockResolvedValue();
    const moduleRef = await Test.createTestingModule({
      providers: [
        HealthService,
        { provide: PrismaService, useValue: { checkConnection } },
      ],
    }).compile();
    const healthService = moduleRef.get(HealthService);

    await expect(healthService.check()).resolves.toEqual({
      status: 'ok',
      database: 'connected',
    });
    expect(checkConnection).toHaveBeenCalledOnce();

    await moduleRef.close();
  });

  it('surfaces database failures instead of reporting healthy', async () => {
    const failure = new Error('database unavailable');
    const checkConnection = vi.fn<() => Promise<void>>().mockRejectedValue(failure);
    const moduleRef = await Test.createTestingModule({
      providers: [
        HealthService,
        { provide: PrismaService, useValue: { checkConnection } },
      ],
    }).compile();
    const healthService = moduleRef.get(HealthService);

    await expect(healthService.check()).rejects.toBe(failure);

    await moduleRef.close();
  });
});
