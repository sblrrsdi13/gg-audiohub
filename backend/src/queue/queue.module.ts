import { BullModule, InjectQueue } from '@nestjs/bullmq';
import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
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
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy: (times: number) => Math.min(times * 1000, 15000),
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
export class QueueModule implements OnModuleInit {
  constructor(
    @InjectQueue(QUEUE_NAMES.AUDIO_CONVERSION) private readonly audioQueue: Queue,
    @InjectQueue(QUEUE_NAMES.AUDIO_UPLOAD) private readonly uploadQueue: Queue,
    @InjectQueue(QUEUE_NAMES.MODERATION_CHECK) private readonly modQueue: Queue,
    @InjectQueue(QUEUE_NAMES.NOTIFICATION) private readonly notifQueue: Queue,
    @InjectQueue(QUEUE_NAMES.CLEANUP) private readonly cleanupQueue: Queue,
  ) {}

  onModuleInit() {
    [this.audioQueue, this.uploadQueue, this.modQueue, this.notifQueue, this.cleanupQueue].forEach((queue) => {
      queue.on('error', () => {
        // Gracefully absorb connection error when Redis is offline locally
      });
    });
  }
}
