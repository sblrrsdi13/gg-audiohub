import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { createAuth } from './auth.instance';
import { AUTH_INSTANCE } from './auth.tokens';

@Global()
@Module({
  providers: [
    {
      provide: AUTH_INSTANCE,
      useFactory: (prisma: PrismaService, config: ConfigService<Env, true>) =>
        createAuth(prisma, config),
      inject: [PrismaService, ConfigService],
    },
  ],
  exports: [AUTH_INSTANCE],
})
export class AuthModule {}
