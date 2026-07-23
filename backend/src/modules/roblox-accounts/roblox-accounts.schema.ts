import { z } from 'zod';
import { CreatorType } from '../../generated/prisma/enums';

export const createRobloxAccountSchema = z.object({
  label: z.string().min(1).max(100),
  apiKey: z.string().min(1),
  creatorType: z.enum(CreatorType),
  creatorId: z.string().min(1).max(30),
});

export type CreateRobloxAccountInput = z.infer<typeof createRobloxAccountSchema>;

export const updateRobloxAccountSchema = z
  .object({
    label: z.string().min(1).max(100),
    apiKey: z.string().min(1),
    creatorType: z.enum(CreatorType),
    creatorId: z.string().min(1).max(30),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateRobloxAccountInput = z.infer<typeof updateRobloxAccountSchema>;

/** API representation — encryptedApiKey must never leave the service layer. */
export interface RobloxAccountResponse {
  id: string;
  label: string;
  creatorType: CreatorType;
  creatorId: string;
  robloxUsername?: string | null;
  robloxDisplayName?: string | null;
  robloxAvatarUrl?: string | null;
  isActive: boolean;
  lastValidatedAt: Date | null;
  createdAt: Date;
  stats?: {
    totalAudio: number;
    approvedAudio: number;
    rejectedAudio: number;
  };
}

export interface ValidateRobloxAccountResponse {
  valid: boolean;
  checkedAt: Date;
  error?: string;
}
