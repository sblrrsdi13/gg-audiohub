import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import { QUEUE_NAMES } from '../../queue/queue.constants';
import { ConversionService } from './conversion/conversion.service';
import { RobloxUploadService } from './roblox-upload/roblox-upload.service';
import { PrismaService } from '../../prisma/prisma.service';
import { JobStatus, ModerationStatus } from '../../generated/prisma/client';

@Processor(QUEUE_NAMES.AUDIO_CONVERSION, {
  stalledInterval: 300000, // Cek stalled job setiap 5 menit saja
  maxStalledCount: 1,
})
export class AudioProcessorWorker extends WorkerHost implements OnModuleInit {
  private readonly logger = new Logger(AudioProcessorWorker.name);

  constructor(
    private readonly conversionService: ConversionService,
    private readonly robloxUploadService: RobloxUploadService,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  onModuleInit() {
    this.worker.on('error', () => {
      // Gracefully absorb connection error when Redis is offline locally
    });
  }

  async process(job: Job<any, any, string>): Promise<any> {
    return this.executeJob(job.data);
  }

  async executeJob(data: any): Promise<any> {
    const {
      conversionJobId,
      uploadJobId,
      robloxAccountId,
      source,
      sourceUrl,
      speed,
      amplify,
      maxDuration,
      fileBuffer,
      originalFileName,
    } = data;

    try {
      // 1. Mark ConversionJob as PROCESSING
      await this.prisma.conversionJob.update({
        where: { id: conversionJobId },
        data: { status: JobStatus.PROCESSING, startedAt: new Date() }
      });

      this.logger.log(`Starting conversion for job ${conversionJobId}`);

      // 2. Run FFmpeg Conversion
      // This will download from URL if needed, apply effects, and return an array of paths to the .ogg chunks
      const convertedFilePaths = await this.conversionService.processAudio({
        source,
        sourceUrl,
        fileBuffer,
        speed,
        amplify,
        maxDuration,
      });

      // 3. Mark ConversionJob as COMPLETED
      await this.prisma.conversionJob.update({
        where: { id: conversionJobId },
        data: { status: JobStatus.COMPLETED, finishedAt: new Date() }
      });

      const originalUploadJob = await this.prisma.uploadJob.findUnique({ 
        where: { id: uploadJobId },
        include: { audioFile: true }
      });

      if (!originalUploadJob) {
        throw new Error(`Upload job ${uploadJobId} not found`);
      }

      // Loop over chunks
      for (let i = 0; i < convertedFilePaths.length; i++) {
        const chunkPath = convertedFilePaths[i];
        let currentUploadJobId = uploadJobId;
        
        let partName = originalFileName || 'Converted Audio';
        if (convertedFilePaths.length > 1) {
          partName = `${partName} (part ${i + 1})`;
        }

        if (i === 0) {
          // Use original upload job and audio file for part 1
          if (convertedFilePaths.length > 1) {
             await this.prisma.audioFile.update({
                where: { id: originalUploadJob.audioFileId },
                data: { title: partName }
             });
          }
        } else {
          // Create new audio file and upload job for part 2+
          const newAudioFile = await this.prisma.audioFile.create({
            data: {
              userId: originalUploadJob.userId,
              title: partName,
              source: originalUploadJob.audioFile.source,
              sourceUrl: originalUploadJob.audioFile.sourceUrl,
              format: originalUploadJob.audioFile.format || 'OGG',
            }
          });
          const newConversionJob = await this.prisma.conversionJob.create({
            data: {
              userId: originalUploadJob.userId,
              audioFileId: newAudioFile.id,
              targetFormat: originalUploadJob.audioFile.format || 'OGG',
              speed: speed,
              volume: amplify,
              status: JobStatus.COMPLETED, // Already completed
              startedAt: new Date(),
              finishedAt: new Date()
            }
          });
          const newUploadJob = await this.prisma.uploadJob.create({
            data: {
              userId: originalUploadJob.userId,
              audioFileId: newAudioFile.id,
              robloxAccountId: robloxAccountId,
            }
          });
          currentUploadJobId = newUploadJob.id;
        }

        // 4. Mark UploadJob as PROCESSING
        await this.prisma.uploadJob.update({
          where: { id: currentUploadJobId },
          data: { status: JobStatus.PROCESSING, startedAt: new Date() }
        });

        this.logger.log(`Starting Roblox upload for job ${currentUploadJobId} (chunk ${i+1})`);

        // 5. Upload to Roblox Open Cloud
        try {
          const uploadResult = await this.robloxUploadService.uploadAudio({
            robloxAccountId,
            filePath: chunkPath,
            fileName: partName,
          });

          // 6. Mark UploadJob as COMPLETED
          await this.prisma.uploadJob.update({
            where: { id: currentUploadJobId },
            data: { 
              status: JobStatus.COMPLETED,
              robloxOperationId: uploadResult.operationId,
              robloxAssetId: uploadResult.assetId,
              moderationStatus: uploadResult.assetId ? ModerationStatus.PENDING : undefined,
              finishedAt: new Date()
            }
          });
        } catch (err: any) {
           this.logger.error(`Upload failed for chunk ${i+1}: ${err.message}`);
           await this.prisma.uploadJob.update({
             where: { id: currentUploadJobId },
             data: { status: JobStatus.FAILED, error: err.message, finishedAt: new Date() }
           });
           // We continue the loop so other chunks can still be uploaded!
        }
      }

      // Cleanup local files
      if (convertedFilePaths.length > 0) {
         // Cleanup base temp folder by calling cleanup on the first chunk's path
         // Our cleanup method checks if the folder ends with 'audiohub-', so it will delete the parent folder
         await this.conversionService.cleanup(convertedFilePaths[0]);
      }

      return { success: true, chunks: convertedFilePaths.length };
    } catch (error: any) {
      this.logger.error(`Job failed: ${error.message}`, error.stack);
      
      // Update both jobs as FAILED if error occurs
      await this.prisma.conversionJob.updateMany({
        where: { id: conversionJobId, status: { not: JobStatus.COMPLETED } },
        data: { status: JobStatus.FAILED, error: error.message }
      });
      await this.prisma.uploadJob.updateMany({
        where: { id: uploadJobId, status: { not: JobStatus.COMPLETED } },
        data: { status: JobStatus.FAILED, error: error.message }
      });

      throw error;
    }
  }
}
