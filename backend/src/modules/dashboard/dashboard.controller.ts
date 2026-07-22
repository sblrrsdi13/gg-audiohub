import { Controller, Get } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import type { SessionUser } from '../../auth/auth.instance';
import { CurrentUser } from '../../auth/decorators';
import { DashboardService, DashboardStats } from './dashboard.service';

@ApiTags('dashboard')
@ApiCookieAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  getStats(@CurrentUser() user: SessionUser): Promise<DashboardStats> {
    return this.dashboardService.getStats(user.id);
  }
}
