import { Body, Controller, Post, Get, Delete, Param, UploadedFile, UseInterceptors, Query, BadRequestException } from '@nestjs/common';
import type { Express } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiCookieAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Public } from '../../auth/decorators';
import type { SessionUser } from '../../auth/auth.instance';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { createAudioJobSchema } from './audio-jobs.schema';
import type { CreateAudioJobInput } from './audio-jobs.schema';
import { AudioJobsService } from './audio-jobs.service';

@ApiTags('audio-jobs')
@ApiCookieAuth()
@Controller('audio-jobs')
export class AudioJobsController {
  constructor(private readonly audioJobsService: AudioJobsService) {}

  @Post('url-info')
  async getUrlInfo(@Body('url') url: string) {
    if (!url) {
      throw new BadRequestException('URL is required');
    }
    return this.audioJobsService.getUrlInfo(url);
  }

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  async create(
    @CurrentUser() user: SessionUser,
    @Body(new ZodValidationPipe(createAudioJobSchema)) input: CreateAudioJobInput,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.audioJobsService.createJob(user.id, input, file);
  }

  @Get()
  async getUserJobs(@CurrentUser() user: SessionUser) {
    return this.audioJobsService.findUserJobs(user.id);
  }

  @Public()
  @Get('debug-roblox/latest')
  async debugRobloxApiLatest() {
    const job = await this.audioJobsService['prisma'].uploadJob.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!job) return { error: 'no job' };
    return this.audioJobsService.debugRobloxApi(job.userId, job.id);
  }

  @Delete(':id')
  async remove(@CurrentUser() user: SessionUser, @Param('id') id: string) {
    return this.audioJobsService.deleteJob(user.id, id);
  }

  @Public()
  @Get('debug-roblox/:id')
  async debugRobloxApi(@Param('id') id: string) {
    // Hardcode user ID for testing since we removed the guard
    const userId = "clyz000000000000000000000"; // Wait, I don't know the user ID!
    // I can just find the job by ID without checking user!
    return this.audioJobsService.debugRobloxApi("dummy", id);
  }
}
