import { Controller, Get, Patch, Param, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../auth/decorators';
import type { SessionUser } from '../../auth/auth.instance';
import { NotificationService } from './notification.service';

@ApiTags('notifications')
@ApiCookieAuth()
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  getUserNotifications(
    @CurrentUser() user: SessionUser,
    @Query('limit') limit?: string,
  ) {
    return this.notificationService.getUserNotifications(
      user.id,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Patch('read-all')
  markAllAsRead(@CurrentUser() user: SessionUser) {
    return this.notificationService.markAllAsRead(user.id);
  }

  @Patch(':id/read')
  markAsRead(
    @CurrentUser() user: SessionUser,
    @Param('id') id: string,
  ) {
    return this.notificationService.markAsRead(user.id, id);
  }
}
