import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { toNodeHandler } from 'better-auth/node';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { Logger as PinoLogger } from 'nestjs-pino';
import { AppModule } from './app.module';
import type { Auth } from './auth/auth.instance';
import { AUTH_INSTANCE } from './auth/auth.tokens';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { TransformInterceptor } from './common/transform.interceptor';
import type { Env } from './config/env';

async function bootstrap(): Promise<void> {
  // bodyParser off: Better Auth reads the raw request stream on /api/auth/*.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    bodyParser: false,
  });
  app.useLogger(app.get(PinoLogger));

  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const isProd = config.get('NODE_ENV', { infer: true }) === 'production';

  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.set('trust proxy', 1);

  // Normalize multi-hop proxy headers (e.g. Vercel -> Ngrok -> Localhost)
  expressApp.use((req, res, next) => {
    if (req.headers['x-forwarded-proto']) {
      const raw = req.headers['x-forwarded-proto'];
      const proto = (Array.isArray(raw) ? raw[0] : raw).split(',')[0].trim();
      req.headers['x-forwarded-proto'] = proto;
    }

    if (req.headers['x-forwarded-host']) {
      const raw = req.headers['x-forwarded-host'];
      const host = (Array.isArray(raw) ? raw[0] : raw).split(',')[0].trim();
      req.headers['x-forwarded-host'] = host;
      req.headers.host = host;
    }
    next();
  });

  app.use(helmet());
  app.use(cookieParser());
  const frontendUrls = (config.get('FRONTEND_URL', { infer: true }) || 'http://localhost:3000')
    .split(',')
    .map((u: string) => u.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || frontendUrls.includes(origin) || origin.endsWith('.vercel.app') || origin.includes('localhost')) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  });

  // Better Auth is mounted before Nest routes and before the JSON body parser.
  const auth = app.get<Auth>(AUTH_INSTANCE);
  expressApp.all('/api/auth/*splat', (req, res, next) => {
    try {
      const handler = toNodeHandler(auth);
      const result = handler(req, res);
      if (result && typeof (result as any).catch === 'function') {
        (result as any).catch((err: any) => {
          console.error('[BetterAuth Unhandled Rejection]', err);
          if (!res.headersSent) {
            res.status(500).json({ error: 'Internal Auth Error', message: err?.message });
          }
        });
      }
    } catch (err: any) {
      console.error('[BetterAuth Sync Exception]', err);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal Auth Error', message: err?.message });
      }
    }
  });

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.enableShutdownHooks();

  if (!isProd) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('AudioHub API')
      .setDescription('Audio conversion & Roblox upload platform API')
      .setVersion('1.0')
      .addCookieAuth('better-auth.session_token')
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));
  }

  const port = config.get('PORT', { infer: true });
  await app.listen(port, '0.0.0.0');

  const logger = new Logger('Bootstrap');
  logger.log(`API ready at http://localhost:${port}/api/v1`);
  if (!isProd) {
    logger.log(`Swagger docs at http://localhost:${port}/api/docs`);
  }
}

void bootstrap();
