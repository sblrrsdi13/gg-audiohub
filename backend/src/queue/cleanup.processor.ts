import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import type { Job } from 'bullmq';
import { QUEUE_NAMES } from './queue.constants';

/**
 * Reference processor — the pattern every worker follows:
 * job data in, side effects via services, status written back to Postgres.
 */
@Processor(QUEUE_NAMES.CLEANUP, {
  stalledInterval: 300000,
  maxStalledCount: 1,
})
export class CleanupProcessor extends WorkerHost implements OnModuleInit {
  private readonly logger = new Logger(CleanupProcessor.name);

  onModuleInit() {
    this.worker.on('error', () => {
      // Gracefully absorb connection error when Redis is offline locally
    });
  }

  async process(job: Job<{ reason?: string }>): Promise<void> {
    this.logger.log(`Cleanup job ${job.id} (${job.data.reason ?? 'scheduled'})`);
    // TODO: delete expired temp files from R2 + prune stale queue rows.
    await Promise.resolve();
  }
}
