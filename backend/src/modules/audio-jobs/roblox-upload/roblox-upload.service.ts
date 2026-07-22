import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import axios from 'axios';
import FormData from 'form-data';
import { PrismaService } from '../../../prisma/prisma.service';
import { CryptoService } from '../../../crypto/crypto.service';

@Injectable()
export class RobloxUploadService {
  private readonly logger = new Logger(RobloxUploadService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  async uploadAudio(params: {
    robloxAccountId: string;
    filePath: string;
    fileName: string;
  }): Promise<{ operationId: string; assetId?: string }> {
    // 1. Get Roblox Account API Key
    const account = await this.prisma.robloxAccount.findUnique({
      where: { id: params.robloxAccountId },
    });

    if (!account) {
      throw new Error(`Roblox Account ${params.robloxAccountId} not found`);
    }

    const apiKey = this.crypto.decrypt(account.encryptedApiKey).trim();
    const creatorId = parseInt(account.creatorId, 10);
    const creatorType = account.creatorType; // USER or GROUP

    // 2. Prepare Form Data
    const fileBuffer = await fs.readFile(params.filePath);
    
    // According to Roblox Open Cloud Assets API v1 docs for Audio:
    const formData = new FormData();
    
    // File content part
    formData.append('fileContent', fileBuffer, {
      filename: 'audio.ogg',
      contentType: 'audio/ogg',
    });

    // Request payload part
    const requestPayload = {
      assetType: 'Audio',
      displayName: params.fileName.substring(0, 50), // Max 50 chars for display name
      description: 'Uploaded via AudioHub',
      creationContext: {
        creator: {
          [creatorType === 'USER' ? 'userId' : 'groupId']: creatorId
        },
        expectedPrice: 0
      }
    };

    formData.append('request', JSON.stringify(requestPayload), {
      contentType: 'application/json'
    });

    this.logger.log(`Uploading ${params.fileName} to Roblox as ${creatorType} ${creatorId}`);

    // 3. Perform the request
    try {
      const response = await axios.post('https://apis.roblox.com/assets/v1/assets', formData, {
        headers: {
          ...formData.getHeaders(),
          'x-api-key': apiKey,
        },
      });

      // The response returns an operation path: "operations/uuid"
      const operationPath = response.data.path;
      const operationId = operationPath.split('/')[1];

      // Poll for completion to get the assetId
      let isDone = false;
      let assetId: string | undefined = undefined;
      let attempts = 0;
      
      this.logger.log(`Polling operation ${operationId} for completion...`);
      
      while (!isDone && attempts < 60) {
        // Wait 3 seconds before polling
        await new Promise(resolve => setTimeout(resolve, 3000));
        attempts++;
        
        try {
          const statusRes = await axios.get(`https://apis.roblox.com/assets/v1/${operationPath}`, {
            headers: {
              'x-api-key': apiKey,
            },
          });
          
          if (statusRes.data.done) {
            isDone = true;
            if (statusRes.data.error) {
              this.logger.error(`Roblox Operation Error: ${JSON.stringify(statusRes.data.error)}`);
              throw new Error(`Roblox Operation Error: ${statusRes.data.error.message || 'Unknown error'}`);
            }
            assetId = statusRes.data.response?.assetId;
            this.logger.log(`Operation complete! Asset ID: ${assetId}`);
          }
        } catch (e: any) {
          if (e.response?.status === 404) {
            // Keep waiting, maybe it's not ready
            this.logger.warn(`Operation not found yet (404), continuing to poll...`);
          } else if (!isDone) {
             this.logger.warn(`Failed to poll operation: ${e.message}`);
          } else {
             throw e; // Throw if it was a real error during the successful done block
          }
        }
      }

      return { operationId, assetId };
    } catch (error: any) {
      this.logger.error(`Failed to upload to Roblox: ${error.message}`);
      if (error.response) {
        this.logger.error(`Roblox API Response: ${JSON.stringify(error.response.data)}`);
        throw new Error(`Roblox API Error: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }
}
