import { Injectable, Logger } from '@nestjs/common';
import { AppError, NotFoundError } from '../../common/errors';
import { CryptoService } from '../../crypto/crypto.service';
import type { RobloxAccountModel } from '../../generated/prisma/models';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateRobloxAccountInput,
  RobloxAccountResponse,
  UpdateRobloxAccountInput,
  ValidateRobloxAccountResponse,
} from './roblox-accounts.schema';
import { CreatorType } from '../../generated/prisma/enums';

/** Roblox Open Cloud Assets endpoint for validating API key + universe access. */
const ROBLOX_OPEN_CLOUD_BASE = 'https://apis.roblox.com/assets/v1';

/** Timeout for outbound Roblox API calls (ms). */
const ROBLOX_API_TIMEOUT_MS = 10_000;

@Injectable()
export class RobloxAccountsService {
  private readonly logger = new Logger(RobloxAccountsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  async list(userId: string): Promise<RobloxAccountResponse[]> {
    const accounts = await this.prisma.robloxAccount.findMany({
      where: { userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    return Promise.all(accounts.map((account) => this.toResponse(account)));
  }

  async findById(userId: string, id: string): Promise<RobloxAccountResponse> {
    const account = await this.prisma.robloxAccount.findFirst({
      where: { id, userId, deletedAt: null },
    });
    if (!account) {
      throw new NotFoundError('Roblox account');
    }
    return await this.toResponse(account);
  }

  async create(userId: string, input: CreateRobloxAccountInput): Promise<RobloxAccountResponse> {
    const profile = await this.fetchRobloxProfile(input.creatorType, input.creatorId);
    
    const account = await this.prisma.robloxAccount.create({
      data: {
        userId,
        label: input.label,
        encryptedApiKey: this.crypto.encrypt(input.apiKey),
        creatorType: input.creatorType,
        creatorId: input.creatorId,
        robloxUsername: profile?.username,
        robloxDisplayName: profile?.displayName,
        robloxAvatarUrl: profile?.avatarUrl,
      },
    });
    return await this.toResponse(account);
  }

  async update(
    userId: string,
    id: string,
    input: UpdateRobloxAccountInput,
  ): Promise<RobloxAccountResponse> {
    // Verify the account exists and belongs to the user
    const existing = await this.prisma.robloxAccount.findFirst({
      where: { id, userId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundError('Roblox account');
    }

    // Build the Prisma update payload — only include provided fields
    const data: Record<string, unknown> = {};
    if (input.label !== undefined) data.label = input.label;
    if (input.apiKey !== undefined) data.encryptedApiKey = this.crypto.encrypt(input.apiKey);
    if (input.creatorType !== undefined) data.creatorType = input.creatorType;
    if (input.creatorId !== undefined) data.creatorId = input.creatorId;

    // If the API key changed, reset validation timestamp
    if (input.apiKey !== undefined) {
      data.lastValidatedAt = null;
    }

    const updated = await this.prisma.robloxAccount.update({
      where: { id },
      data,
    });

    return await this.toResponse(updated);
  }

  async remove(userId: string, id: string): Promise<void> {
    const { count } = await this.prisma.robloxAccount.updateMany({
      where: { id, userId, deletedAt: null },
      data: { deletedAt: new Date(), isActive: false },
    });
    if (count === 0) {
      throw new NotFoundError('Roblox account');
    }
  }

  /**
   * Validates a Roblox Open Cloud API key by making a lightweight request
   * to the Assets API. This verifies:
   * 1. The API key is valid and not revoked
   * 2. The key has the necessary scopes for the target universe
   *
   * On success, updates `lastValidatedAt` and sets `isActive = true`.
   * On failure, sets `isActive = false` and returns the error.
   */
  async validateWithRoblox(
    userId: string,
    id: string,
  ): Promise<ValidateRobloxAccountResponse> {
    const account = await this.prisma.robloxAccount.findFirst({
      where: { id, userId, deletedAt: null },
    });
    if (!account) {
      throw new NotFoundError('Roblox account');
    }

    const apiKey = this.crypto.decrypt(account.encryptedApiKey);
    const checkedAt = new Date();

    try {
      // Use the Assets API list endpoint as a lightweight validation probe.
      // A valid key with correct scopes returns 200 (possibly empty list).
      // An invalid key returns 401/403.
      const url = `${ROBLOX_OPEN_CLOUD_BASE}/operations?assetId=0&maxPageSize=1`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-api-key': apiKey,
        },
        signal: AbortSignal.timeout(ROBLOX_API_TIMEOUT_MS),
      });

      if (response.ok || response.status === 404) {
        const profile = await this.fetchRobloxProfile(account.creatorType, account.creatorId);
        
        // 200 = valid key + scopes, 404 = valid key but no operations found (still valid)
        await this.prisma.robloxAccount.update({
          where: { id },
          data: { 
            lastValidatedAt: checkedAt, 
            isActive: true,
            robloxUsername: profile?.username || account.robloxUsername,
            robloxDisplayName: profile?.displayName || account.robloxDisplayName,
            robloxAvatarUrl: profile?.avatarUrl || account.robloxAvatarUrl,
          },
        });

        this.logger.log(`Roblox account ${id} validated successfully`);
        return { valid: true, checkedAt };
      }

      // 401 = invalid/revoked key, 403 = insufficient scopes
      const errorBody = await response.text().catch(() => 'Unknown error');
      const errorMessage =
        response.status === 401
          ? 'API key is invalid or has been revoked'
          : response.status === 403
            ? 'API key does not have the required scopes for this universe'
            : `Roblox API returned HTTP ${response.status}: ${errorBody}`;

      await this.prisma.robloxAccount.update({
        where: { id },
        data: { lastValidatedAt: checkedAt, isActive: false },
      });

      this.logger.warn(`Roblox account ${id} validation failed: ${errorMessage}`);
      return { valid: false, checkedAt, error: errorMessage };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error connecting to Roblox API';

      this.logger.error(`Roblox account ${id} validation error: ${message}`);

      await this.prisma.robloxAccount.update({
        where: { id },
        data: { lastValidatedAt: checkedAt, isActive: false },
      });

      return { valid: false, checkedAt, error: `Connection error: ${message}` };
    }
  }

  /**
   * Retrieves the decrypted API key for a Roblox account.
   * Only used internally by other services (e.g., UploadJobService).
   * Never expose this through the controller layer.
   */
  async getDecryptedApiKey(userId: string, accountId: string): Promise<string> {
    const account = await this.prisma.robloxAccount.findFirst({
      where: { id: accountId, userId, deletedAt: null, isActive: true },
    });
    if (!account) {
      throw new NotFoundError('Roblox account');
    }
    if (!account.isActive) {
      throw new AppError(
        'ACCOUNT_INACTIVE',
        'This Roblox account has been deactivated. Please re-validate.',
      );
    }
    return this.crypto.decrypt(account.encryptedApiKey);
  }

  private async toResponse(account: RobloxAccountModel): Promise<RobloxAccountResponse> {
    const [totalAudio, approvedAudio, rejectedAudio] = await Promise.all([
      this.prisma.uploadJob.count({ where: { robloxAccountId: account.id } }),
      this.prisma.uploadJob.count({ where: { robloxAccountId: account.id, moderationStatus: 'APPROVED' } }),
      this.prisma.uploadJob.count({ where: { robloxAccountId: account.id, moderationStatus: 'REJECTED' } }),
    ]);

    return {
      id: account.id,
      label: account.label,
      creatorType: account.creatorType,
      creatorId: account.creatorId,
      robloxUsername: account.robloxUsername,
      robloxDisplayName: account.robloxDisplayName,
      robloxAvatarUrl: account.robloxAvatarUrl,
      isActive: account.isActive,
      lastValidatedAt: account.lastValidatedAt,
      createdAt: account.createdAt,
      stats: { totalAudio, approvedAudio, rejectedAudio },
    };
  }

  private async fetchRobloxProfile(creatorType: CreatorType, creatorId: string): Promise<{ username: string; displayName: string; avatarUrl: string } | null> {
    try {
      let username = '';
      let displayName = '';
      let avatarUrl = '';

      if (creatorType === CreatorType.USER) {
        const userRes = await fetch(`https://users.roblox.com/v1/users/${creatorId}`);
        if (userRes.ok) {
          const userData = await userRes.json();
          username = userData.name;
          displayName = userData.displayName || userData.name;
        }

        const avatarRes = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${creatorId}&size=420x420&format=Png&isCircular=false`);
        if (avatarRes.ok) {
          const avatarData = await avatarRes.json();
          if (avatarData.data && avatarData.data[0]) {
            avatarUrl = avatarData.data[0].imageUrl;
          }
        }
      } else if (creatorType === CreatorType.GROUP) {
        const groupRes = await fetch(`https://groups.roblox.com/v1/groups/${creatorId}`);
        if (groupRes.ok) {
          const groupData = await groupRes.json();
          username = groupData.name;
          displayName = groupData.name;
        }

        const iconRes = await fetch(`https://thumbnails.roblox.com/v1/groups/icons?groupIds=${creatorId}&size=420x420&format=Png&isCircular=false`);
        if (iconRes.ok) {
          const iconData = await iconRes.json();
          if (iconData.data && iconData.data[0]) {
            avatarUrl = iconData.data[0].imageUrl;
          }
        }
      }

      if (username || avatarUrl || displayName) {
        return { username, displayName, avatarUrl };
      }
      return null;
    } catch (error) {
      this.logger.warn(`Failed to fetch Roblox profile for ${creatorType} ${creatorId}: ${error}`);
      return null;
    }
  }
}
