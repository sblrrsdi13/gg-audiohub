import { Injectable, BadRequestException, Logger, Inject } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../redis/redis.module';
import { QUEUE_NAMES } from '../../queue/queue.constants';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAudioJobInput } from './audio-jobs.schema';
import { AudioSource, AudioFormat, ModerationStatus } from '../../generated/prisma/client';
import ytDlp from 'yt-dlp-exec';
import { execFile } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import axios from 'axios';
import { fixCookieString } from '../../utils/cookie-utils';
import { getYtDlpPath } from '../../utils/ytdlp-utils';
import { AudioProcessorWorker } from './audio-processor.worker';

const execFileAsync = promisify(execFile);

import { CryptoService } from '../../crypto/crypto.service';

@Injectable()
export class AudioJobsService {
  private readonly logger = new Logger(AudioJobsService.name);
  constructor(
    @InjectQueue(QUEUE_NAMES.AUDIO_CONVERSION) private readonly conversionQueue: Queue,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
    private readonly audioProcessorWorker: AudioProcessorWorker,
  ) {}

  async getUrlInfo(url: string) {
    try {
      const args = [
        url,
        '--dump-single-json',
        '--no-warnings',
        '--extractor-args',
        'youtube:player_client=android,web'
      ];
      
      if (process.env.YOUTUBE_COOKIES) {
        const cookiePath = path.join(os.tmpdir(), 'yt-cookies.txt');
        const cookieText = fixCookieString(process.env.YOUTUBE_COOKIES);
        await fs.writeFile(cookiePath, cookieText);
        args.push('--cookies', cookiePath);
      }

      const { stdout } = await execFileAsync(getYtDlpPath(), args);
      const info = JSON.parse(stdout);
      return {
        title: info.title,
        duration: info.duration,
        thumbnail: info.thumbnail,
        uploader: info.uploader
      };
    } catch (e: any) {
      console.error('[YTDLP-URL-INFO-ERROR]', e.message);
      throw new BadRequestException('V3 Failed to fetch URL info: ' + e.message);
    }
  }

  async createJob(userId: string, input: CreateAudioJobInput, file?: Express.Multer.File) {
    if (input.source === 'LOCAL_UPLOAD' && !file) {
      throw new BadRequestException('File is required for local upload');
    }

    if (input.source !== 'LOCAL_UPLOAD' && !input.sourceUrl) {
      throw new BadRequestException('URL is required for remote sources');
    }

    // 1. Create AudioFile record
    const audioFile = await this.prisma.audioFile.create({
      data: {
        userId,
        title: input.fileName || file?.originalname || 'Audio Upload',
        source: input.source as AudioSource,
        sourceUrl: input.sourceUrl,
        format: AudioFormat.OGG,
      }
    });

    // 2. Create ConversionJob record
    const conversionJob = await this.prisma.conversionJob.create({
      data: {
        userId,
        audioFileId: audioFile.id,
        targetFormat: AudioFormat.OGG,
        speed: input.speed,
        volume: input.amplify,
      }
    });

    // 3. Create UploadJob record
    const uploadJob = await this.prisma.uploadJob.create({
      data: {
        userId,
        audioFileId: audioFile.id,
        robloxAccountId: input.robloxAccountId,
      }
    });

    // 4. Dispatch to BullMQ or direct worker execution
    let fileBuffer;
    if (file) {
      fileBuffer = file.buffer.toString('base64');
    }

    const jobPayload = {
      conversionJobId: conversionJob.id,
      uploadJobId: uploadJob.id,
      robloxAccountId: input.robloxAccountId,
      source: input.source,
      sourceUrl: input.sourceUrl,
      speed: input.speed,
      amplify: input.amplify,
      maxDuration: input.maxDuration,
      fileBuffer, 
      originalFileName: audioFile.title,
    };

    const isRedisReady = this.redis && this.redis.status === 'ready';

    if (isRedisReady) {
      try {
        await Promise.race([
          this.conversionQueue.add('convert-audio', jobPayload),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Queue timeout (2000ms)')), 2000)),
        ]);
        this.logger.log(`Dispatched audio conversion job ${conversionJob.id} to BullMQ queue`);
      } catch (err: any) {
        this.logger.warn(`Failed to dispatch to BullMQ (${err.message}). Falling back to direct in-process conversion.`);
        this.runDirectly(jobPayload);
      }
    } else {
      this.logger.log(`Redis is offline (${this.redis?.status ?? 'unknown'}). Executing audio conversion job ${conversionJob.id} directly in background.`);
      this.runDirectly(jobPayload);
    }

    return {
      success: true,
      data: {
        audioFileId: audioFile.id,
        conversionJobId: conversionJob.id,
        uploadJobId: uploadJob.id,
      }
    };
  }

  private runDirectly(jobPayload: any): void {
    setImmediate(async () => {
      try {
        await this.audioProcessorWorker.executeJob(jobPayload);
      } catch (err: any) {
        this.logger.error(`Direct execution failed for job ${jobPayload.conversionJobId}: ${err.message}`, err.stack);
      }
    });
  }

  async findUserJobs(userId: string) {
    const jobs = await this.prisma.uploadJob.findMany({
      where: { userId },
      include: {
        audioFile: true,
        robloxAccount: {
          select: { label: true, robloxUsername: true, robloxDisplayName: true, creatorId: true, creatorType: true, encryptedApiKey: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Check pending moderation statuses on the fly
    const pendingJobs = jobs.filter(j => j.moderationStatus === ModerationStatus.PENDING && j.robloxAssetId);
    
    if (pendingJobs.length > 0) {
      // Process concurrently, but we can limit to avoid rate limits if there are many. For now Promise.all is fine for a small number.
      await Promise.all(pendingJobs.map(async (job) => {
        try {
          const apiKey = this.crypto.decrypt(job.robloxAccount.encryptedApiKey);
          const response = await axios.get(`https://apis.roblox.com/assets/v1/assets/${job.robloxAssetId}`, {
            headers: { 'x-api-key': apiKey.trim() }
          });
          
          if (response.data && response.data.moderationResult) {
            console.log(`[DEBUG] Moderation response for ${job.robloxAssetId}:`, response.data.moderationResult);
            const modStatus = (response.data.moderationResult.moderationState || '').toUpperCase();
            let newStatus: ModerationStatus = ModerationStatus.PENDING;
            if (modStatus === 'MODERATION_STATE_APPROVED' || modStatus === 'APPROVED') newStatus = ModerationStatus.APPROVED;
            else if (modStatus === 'MODERATION_STATE_REJECTED' || modStatus === 'REJECTED') newStatus = ModerationStatus.REJECTED;
            
            if (newStatus !== ModerationStatus.PENDING) {
              await this.prisma.uploadJob.update({
                where: { id: job.id },
                data: { moderationStatus: newStatus }
              });
              job.moderationStatus = newStatus; // update the local object so the UI sees it immediately
            }
          } else if (response.data && response.data.assetId) {
             // If there's an asset but no moderationResult, it often means it's fully approved and public.
             await this.prisma.uploadJob.update({
               where: { id: job.id },
               data: { moderationStatus: ModerationStatus.APPROVED }
             });
             job.moderationStatus = ModerationStatus.APPROVED;
          }
        } catch (error: any) {
          // Ignore API errors, we'll try again on the next request
          console.error(`Failed to fetch moderation status for asset ${job.robloxAssetId}:`, error.message);
        }
      }));
    }

    // Also fetch the associated conversion jobs
    const conversionJobs = await this.prisma.conversionJob.findMany({
      where: { userId, audioFileId: { in: jobs.map(j => j.audioFileId) } },
    });

    return jobs.map(job => {
      const conversion = conversionJobs.find(c => c.audioFileId === job.audioFileId);
      return {
        id: job.id,
        filename: job.audioFile.title,
        status: job.status,
        robloxStatus: job.moderationStatus,
        speed: conversion?.speed || 1,
        amplify: conversion?.volume || 0,
        assetId: job.robloxAssetId,
        date: job.createdAt,
        robloxAccountLabel: job.robloxAccount.label,
        robloxAccountUsername: job.robloxAccount.robloxUsername,
        robloxAccountDisplayName: job.robloxAccount.robloxDisplayName,
        durationMs: job.audioFile.durationMs,
        description: job.audioFile.description,
        error: job.error || conversion?.error,
      };
    });
  }

  async deleteJob(userId: string, jobId: string) {
    const job = await this.prisma.uploadJob.findUnique({
      where: { id: jobId }
    });

    if (!job) {
      throw new BadRequestException('Job not found');
    }

    if (job.userId !== userId) {
      throw new BadRequestException('Unauthorized to delete this job');
    }

    // Delete UploadJob, ConversionJob, and AudioFile
    await this.prisma.uploadJob.delete({ where: { id: jobId } });
    
    const conversionJob = await this.prisma.conversionJob.findFirst({
      where: { audioFileId: job.audioFileId }
    });
    
    if (conversionJob) {
      await this.prisma.conversionJob.delete({ where: { id: conversionJob.id } });
    }
    
    await this.prisma.audioFile.delete({ where: { id: job.audioFileId } });

    return { success: true };
  }

  async debugRobloxApi(userId: string, jobId: string) {
    const job = await this.prisma.uploadJob.findUnique({
      where: { id: jobId },
      include: { robloxAccount: true }
    });
    if (!job) return { error: 'Job not found' };
    const apiKey = this.crypto.decrypt(job.robloxAccount.encryptedApiKey);
    try {
      const response = await axios.get(`https://apis.roblox.com/assets/v1/assets/${job.robloxAssetId}`, {
        headers: { 'x-api-key': apiKey.trim() }
      });
      return response.data;
    } catch (e: any) {
      return { error: e.message, data: e.response?.data };
    }
  }

}
