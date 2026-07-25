import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ytDlp from 'yt-dlp-exec';
import { execFile } from 'child_process';
import { promisify } from 'util';
const execFileAsync = promisify(execFile);
import { v4 as uuidv4 } from 'uuid';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

@Injectable()
export class ConversionService {
  private readonly logger = new Logger(ConversionService.name);

  async processAudio(params: {
    source: string;
    sourceUrl?: string;
    fileBuffer?: string;
    speed: number;
    amplify: number;
    maxDuration: number;
  }): Promise<string[]> {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'audiohub-'));
    let inputPath = '';

    try {
      if (params.source === 'LOCAL_UPLOAD' && params.fileBuffer) {
        inputPath = path.join(tempDir, `input-${uuidv4()}.raw`);
        const buffer = Buffer.from(params.fileBuffer, 'base64');
        await fs.writeFile(inputPath, buffer);
      } else if (params.sourceUrl) {
        inputPath = path.join(tempDir, `input-${uuidv4()}.mp3`);
        this.logger.log(`Downloading audio from ${params.sourceUrl}`);
        
        // Execute yt-dlp to download the best audio (with retry logic)
        let downloadSuccess = false;
        let lastError: any;
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const ytDlpArgs = [
              params.sourceUrl,
              '-x', // extract audio
              '--audio-format', 'mp3',
              '-o', inputPath,
              '--no-warnings',
              '--prefer-free-formats',
              '--ffmpeg-location', ffmpegInstaller.path
            ];

            if (process.env.YOUTUBE_COOKIES) {
              const cookiePath = path.join(os.tmpdir(), 'yt-cookies.txt');
              let cookieText = process.env.YOUTUBE_COOKIES.replace(/\\n/g, '\n');
              if (!cookieText.includes('# Netscape HTTP Cookie File')) {
                cookieText = '# Netscape HTTP Cookie File\n' + cookieText;
              }
              await fs.writeFile(cookiePath, cookieText);
              ytDlpArgs.push('--cookies', cookiePath);
            }

            // Progressive fallback strategies for bypassing 403 errors
            if (attempt === 1) {
              ytDlpArgs.push('--extractor-args', 'youtube:player_client=android,web');
            } else if (attempt === 2) {
              ytDlpArgs.push('--extractor-args', 'youtube:player_client=tv,web');
            } else if (attempt === 3) {
              ytDlpArgs.push('--extractor-args', 'youtube:player_client=ios');
            }

            await execFileAsync('yt-dlp', ytDlpArgs);
            downloadSuccess = true;
            break;
          } catch (e: any) {
            lastError = e;
            this.logger.warn(`Download attempt ${attempt} failed: ${e.message}`);
            // Wait before retry
            if (attempt < 3) await new Promise(res => setTimeout(res, 2000));
          }
        }
        
        if (!downloadSuccess) {
          throw new Error(`Failed to download audio after 3 attempts: ${lastError?.message}`);
        }
      } else {
        throw new Error('Invalid source parameters');
      }

      const jobIdStr = uuidv4();
      const outputPattern = path.join(tempDir, `output-${jobIdStr}_%03d.ogg`);
      this.logger.log(`Processing audio into chunks to ${outputPattern}`);

      return await new Promise((resolve, reject) => {
        let command = ffmpeg(inputPath);
        const filters: string[] = [];
        
        // Apply speed AND pitch to perfectly counter Roblox's PlaybackSpeed
        if (params.speed !== 1.0) {
          const targetRate = Math.round(48000 * params.speed);
          filters.push('aresample=48000', `asetrate=${targetRate}`, 'aresample=44100');
        }

        // Apply amplify
        if (params.amplify !== 0) {
          filters.push(`volume=${params.amplify}dB`);
        }

        if (filters.length > 0) {
          command = command.audioFilters(filters.join(','));
        }

        // Split audio into chunks using FFmpeg segment muxer
        command
          .outputOptions([
            '-f segment',
            `-segment_time ${params.maxDuration}`, // e.g. 400 seconds
            '-c:a libvorbis' // force vorbis codec for ogg inside segments
          ])
          .on('error', (err) => {
            this.logger.error(`FFmpeg error: ${err.message}`);
            reject(new Error(`Conversion failed: ${err.message}`));
          })
          .on('end', async () => {
            this.logger.log('FFmpeg processing completed');
            try {
              const files = await fs.readdir(tempDir);
              const outputFiles = files
                .filter(f => f.startsWith(`output-${jobIdStr}_`) && f.endsWith('.ogg'))
                .sort() // 000, 001, 002...
                .map(f => path.join(tempDir, f));
                
              resolve(outputFiles);
            } catch (err: any) {
              reject(new Error(`Failed to read output directory: ${err.message}`));
            }
          })
          .save(outputPattern);
      });
    } catch (error) {
      // Attempt cleanup on failure
      await this.cleanup(tempDir).catch(() => {});
      throw error;
    }
  }

  async cleanup(filePathOrDir: string): Promise<void> {
    try {
      const stats = await fs.stat(filePathOrDir);
      if (stats.isDirectory()) {
        await fs.rm(filePathOrDir, { recursive: true, force: true });
      } else {
        // Also remove the parent temp directory if we know it
        const dir = path.dirname(filePathOrDir);
        if (dir.includes('audiohub-')) {
          await fs.rm(dir, { recursive: true, force: true });
        } else {
          await fs.rm(filePathOrDir, { force: true });
        }
      }
    } catch (e) {
      this.logger.warn(`Failed to cleanup ${filePathOrDir}`);
    }
  }
}
