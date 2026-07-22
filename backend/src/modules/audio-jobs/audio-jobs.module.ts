import { Module } from '@nestjs/common';
import { QueueModule } from '../../queue/queue.module';
import { AudioJobsController } from './audio-jobs.controller';
import { AudioJobsService } from './audio-jobs.service';
import { ConversionService } from './conversion/conversion.service';
import { RobloxUploadService } from './roblox-upload/roblox-upload.service';
import { AudioProcessorWorker } from './audio-processor.worker';

@Module({
  imports: [QueueModule],
  controllers: [AudioJobsController],
  providers: [AudioJobsService, ConversionService, RobloxUploadService, AudioProcessorWorker]
})
export class AudioJobsModule {}
