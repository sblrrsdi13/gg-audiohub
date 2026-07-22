import { z } from 'zod';
import { AudioSource } from '../../generated/prisma/client';

export const createAudioJobSchema = z.object({
  robloxAccountId: z.string().uuid(),
  source: z.nativeEnum(AudioSource),
  sourceUrl: z.string().url().optional(), // Required if source is YOUTUBE or SOUNDCLOUD
  speed: z.coerce.number().min(0.5).max(4.0).default(2.3),
  amplify: z.coerce.number().min(-20).max(20).default(-4),
  maxDuration: z.coerce.number().min(10).max(600).default(400),
  fileName: z.string().optional(),
}).refine(
  (data) => {
    if (data.source === AudioSource.YOUTUBE || data.source === AudioSource.SOUNDCLOUD || data.source === AudioSource.DIRECT_URL) {
      return !!data.sourceUrl;
    }
    return true;
  },
  {
    message: 'sourceUrl is required when source is YOUTUBE, SOUNDCLOUD, or DIRECT_URL',
    path: ['sourceUrl'],
  }
);

export type CreateAudioJobInput = z.infer<typeof createAudioJobSchema>;
