import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env';
import { CleanupProcessor } from './cleanup.processor';
import { QUEUE_NAMES } from './queue.constants';

function redisConnection(url: string) {
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: Number(parsed.port || 6379),
    username: parsed.username || undefined,
    password: parsed.password || undefined,
    db: Number(parsed.pathname.slice(1) || 0),
    tls: parsed.protocol === 'rediss:' ? {} : undefined,
  };
}

const queues = Object.values(QUEUE_NAMES).map((name) =>
  BullModule.registerQueue({
    name,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5_000 },
      removeOnComplete: { age: 24 * 3_600, count: 1_000 },
      removeOnFail: { age: 7 * 24 * 3_600 },
    },
    // Optimasi agar BullMQ tidak terlalu agresif mengecek Redis:
    settings: {
      stalledInterval: 300000, // Cek stalled job setiap 5 menit saja (default 30 detik)
      maxStalledCount: 1,
    }
  }),
);

@Module({
  imports: [
    BullModule.forRootAsync({
      useFactory: (config: ConfigService<Env, true>) => ({
        connection: redisConnection(config.get('REDIS_URL', { infer: true })),
      }),
      inject: [ConfigService],
    }),
    ...queues,
  ],
  providers: [CleanupProcessor],
  exports: queues,
})
export class QueueModule {}
