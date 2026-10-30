import { ConfigService } from '@nestjs/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { Env } from '../config/env';
import type { PrismaService } from '../prisma/prisma.service';

type BetterAuthOptions = Parameters<typeof betterAuth>[0];
type SocialProviders = NonNullable<BetterAuthOptions['socialProviders']>;

export function createAuth(prisma: PrismaService, config: ConfigService<Env, true>) {
  const get = <K extends keyof Env>(key: K): Env[K] => config.get(key, { infer: true });

  const socialProviders: SocialProviders = {};
  const discordId = get('DISCORD_CLIENT_ID');
  const discordSecret = get('DISCORD_CLIENT_SECRET');
  if (discordId && discordSecret) {
    socialProviders.discord = { clientId: discordId, clientSecret: discordSecret };
  }
  const googleId = get('GOOGLE_CLIENT_ID');
  const googleSecret = get('GOOGLE_CLIENT_SECRET');
  if (googleId && googleSecret) {
    socialProviders.google = { clientId: googleId, clientSecret: googleSecret };
  }
  const githubId = get('GITHUB_CLIENT_ID');
  const githubSecret = get('GITHUB_CLIENT_SECRET');
  if (githubId && githubSecret) {
    socialProviders.github = { clientId: githubId, clientSecret: githubSecret };
  }

  const frontendUrls = (get('FRONTEND_URL') || 'http://localhost:3000')
    .split(',')
    .map((u) => u.trim().replace(/\/$/, ''))
    .filter(Boolean);

  return betterAuth({
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    baseURL: get('BETTER_AUTH_URL'),
    basePath: '/api/auth',
    secret: get('BETTER_AUTH_SECRET'),
    trustedOrigins: [
      ...frontendUrls,
      'https://*.vercel.app',
      'https://*.ngrok-free.dev',
      'https://device-spud-zodiac.ngrok-free.dev',
      'http://localhost:3000',
    ],
    emailAndPassword: { enabled: true },
    socialProviders,
    user: {
      additionalFields: {
        role: { type: 'string', defaultValue: 'MEMBER', input: false },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type SessionData = Auth['$Infer']['Session'];
export type SessionUser = SessionData['user'];
