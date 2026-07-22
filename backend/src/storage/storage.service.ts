import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageNotConfiguredError } from '../common/errors';
import type { Env } from '../config/env';

const PRESIGN_TTL_SECONDS = 15 * 60;

/** Cloudflare R2 via the S3 API. Boots without credentials; methods fail explicitly instead. */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: S3Client | null = null;
  private readonly bucket: string | null = null;

  constructor(config: ConfigService<Env, true>) {
    const accountId = config.get('R2_ACCOUNT_ID', { infer: true });
    const accessKeyId = config.get('R2_ACCESS_KEY_ID', { infer: true });
    const secretAccessKey = config.get('R2_SECRET_ACCESS_KEY', { infer: true });
    const bucket = config.get('R2_BUCKET', { infer: true });

    if (accountId && accessKeyId && secretAccessKey && bucket) {
      this.client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey },
      });
      this.bucket = bucket;
    } else {
      this.logger.warn('R2 credentials missing — storage endpoints are disabled');
    }
  }

  private assertConfigured(): { client: S3Client; bucket: string } {
    if (!this.client || !this.bucket) {
      throw new StorageNotConfiguredError();
    }
    return { client: this.client, bucket: this.bucket };
  }

  /** Presigned PUT URL — the browser uploads directly to R2. */
  getUploadUrl(key: string, contentType: string): Promise<string> {
    const { client, bucket } = this.assertConfigured();
    return getSignedUrl(client, new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }), {
      expiresIn: PRESIGN_TTL_SECONDS,
    });
  }

  /** Presigned GET URL for downloads/previews. */
  getDownloadUrl(key: string): Promise<string> {
    const { client, bucket } = this.assertConfigured();
    return getSignedUrl(client, new GetObjectCommand({ Bucket: bucket, Key: key }), {
      expiresIn: PRESIGN_TTL_SECONDS,
    });
  }

  async deleteObject(key: string): Promise<void> {
    const { client, bucket } = this.assertConfigured();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  }
}
