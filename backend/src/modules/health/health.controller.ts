import { Controller, Get, Inject } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import Redis from 'ioredis';
import { Public } from '../../auth/decorators';
import { PrismaService } from '../../prisma/prisma.service';
import { REDIS_CLIENT } from '../../redis/redis.module';

type DependencyStatus = 'up' | 'down';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  @Public()
  @Get()
  health(): { status: 'ok'; uptime: number; timestamp: string } {
    return { status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('ready')
  async ready(): Promise<{
    status: 'ok' | 'degraded';
    dependencies: { database: DependencyStatus; redis: DependencyStatus };
  }> {
    const [database, redis] = await Promise.all([
      this.prisma.$queryRaw`SELECT 1`.then(
        (): DependencyStatus => 'up',
        (): DependencyStatus => 'down',
      ),
      this.redis.ping().then(
        (): DependencyStatus => 'up',
        (): DependencyStatus => 'down',
      ),
    ]);
    return {
      status: database === 'up' && redis === 'up' ? 'ok' : 'degraded',
      dependencies: { database, redis },
    };
  }
}
