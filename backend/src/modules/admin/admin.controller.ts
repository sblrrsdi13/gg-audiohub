import { Body, Controller, Get, Param, Patch, Query, Post } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import type { SessionUser } from '../../auth/auth.instance';
import { CurrentUser, Roles } from '../../auth/decorators';
import { Role, JobStatus, Plan, PaymentStatus } from '../../generated/prisma/enums';
import { AdminService } from './admin.service';

@ApiTags('admin')
@ApiCookieAuth()
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  getUsers(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
    @Query('role') role?: Role,
  ) {
    return this.adminService.getUsers(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      search,
      role,
    );
  }

  @Get('users/recent')
  getRecentUsers() {
    return this.adminService.getRecentUsers();
  }

  @Patch('users/:id/ban')
  banUser(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser() actor: SessionUser,
  ) {
    return this.adminService.banUser(id, reason || 'Banned by admin', actor);
  }

  @Patch('users/:id/unban')
  unbanUser(
    @Param('id') id: string,
    @CurrentUser() actor: SessionUser,
  ) {
    return this.adminService.unbanUser(id, actor);
  }

  @Patch('users/:id/role')
  changeUserRole(
    @Param('id') id: string,
    @Body('role') newRole: Role,
    @CurrentUser() actor: SessionUser,
  ) {
    return this.adminService.changeUserRole(id, newRole, actor.role as Role, actor);
  }

  @Get('jobs')
  getJobs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: JobStatus,
  ) {
    return this.adminService.getJobs(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      status,
    );
  }

  @Get('jobs/recent')
  getRecentJobs() {
    return this.adminService.getRecentJobs();
  }

  @Get('roblox-accounts')
  getRobloxAccounts(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getRobloxAccounts(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      search,
    );
  }

  @Get('payments')
  getPayments(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: PaymentStatus,
  ) {
    return this.adminService.getPayments(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      status,
    );
  }

  @Get('subscriptions')
  getSubscriptions(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('plan') plan?: Plan,
  ) {
    return this.adminService.getSubscriptions(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      plan,
    );
  }

  @Patch('users/:id/plan')
  changeUserPlan(
    @Param('id') id: string,
    @Body('plan') plan: Plan,
    @CurrentUser() actor: SessionUser,
  ) {
    return this.adminService.changeUserPlan(id, plan, actor);
  }

  @Get('settings')
  getSettings() {
    return this.adminService.getSettings();
  }

  @Patch('settings')
  updateSettings(
    @Body() body: any,
    @CurrentUser() actor: SessionUser,
  ) {
    return this.adminService.updateSettings(body, actor);
  }

  @Post('broadcast')
  sendBroadcast(
    @Body() body: { title: string; message: string; channel?: 'IN_APP' | 'EMAIL' | 'DISCORD' },
    @CurrentUser() actor: SessionUser,
  ) {
    return this.adminService.sendBroadcast(body.title, body.message, body.channel || 'IN_APP', actor);
  }

  // --- AUDIT LOGS ---

  @Get('audit')
  getAuditLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('action') action?: string,
    @Query('targetType') targetType?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAuditLogs(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      action,
      targetType,
      search,
    );
  }

  @Get('audit/stats')
  getAuditLogStats() {
    return this.adminService.getAuditLogStats();
  }

  // --- DATABASE BACKUP & RESTORE (SUPER_ADMIN ONLY) ---

  @Get('backup/stats')
  @Roles(Role.SUPER_ADMIN)
  getBackupStats() {
    return this.adminService.getDatabaseBackupStats();
  }

  @Get('backup/export')
  @Roles(Role.SUPER_ADMIN)
  exportBackup(@CurrentUser() actor: SessionUser) {
    return this.adminService.exportDatabaseBackup(actor);
  }

  @Post('backup/restore')
  @Roles(Role.SUPER_ADMIN)
  restoreBackup(
    @CurrentUser() actor: SessionUser,
    @Body() body: { data: any },
  ) {
    return this.adminService.restoreDatabaseBackup(actor, body.data);
  }
}
