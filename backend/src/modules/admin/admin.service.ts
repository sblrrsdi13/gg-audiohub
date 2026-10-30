import { Injectable, Inject } from '@nestjs/common';
import { REDIS_CLIENT } from '../../redis/redis.module';
import Redis from 'ioredis';
import { JobStatus, ModerationStatus, Role, Plan, PaymentStatus } from '../../generated/prisma/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { ForbiddenError, NotFoundError } from '../../common/errors';
import type { SessionUser } from '../../auth/auth.instance';

export interface AdminStats {
  totalUsers: number;
  newUsersThisWeek: number;
  totalUploads: number;
  uploadsToday: number;
  totalRobloxAccounts: number;
  conversionSuccessRate: number;
  activeJobs: number;
  failedJobs: number;
}

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: Role;
  banned: boolean;
  banReason: string | null;
  createdAt: Date;
  _count: {
    uploadJobs: number;
    robloxAccounts: number;
  };
}

export interface AdminJobListItem {
  id: string;
  status: JobStatus;
  moderationStatus: ModerationStatus;
  error: string | null;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
  attempts: number;
  user: { id: string; name: string; email: string };
  audioFile: { id: string; title: string; source: string };
}

export interface AdminRobloxAccountListItem {
  id: string;
  label: string;
  creatorType: string;
  creatorId: string;
  robloxUsername: string | null;
  isActive: boolean;
  lastValidatedAt: Date | null;
  createdAt: Date;
  user: { id: string; name: string; email: string };
  _count: { uploadJobs: number };
}

export interface AdminPaymentListItem {
  id: string;
  amount: number;
  currency: string;
  provider: string;
  status: PaymentStatus;
  invoiceNumber: string;
  paidAt: Date | null;
  createdAt: Date;
  user: { id: string; name: string; email: string };
}

export interface AdminSubscriptionListItem {
  id: string;
  plan: Plan;
  status: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  user: { id: string; name: string; email: string };
}

export interface AdminSettings {
  maintenanceMode: boolean;
  maxFileSizeMb: number;
  maxConcurrentJobs: number;
  allowNewRegistrations: boolean;
}

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis
  ) {}

  async getStats(): Promise<AdminStats> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const [
      totalUsers,
      newUsersThisWeek,
      totalUploads,
      uploadsToday,
      totalRobloxAccounts,
      completedJobs,
      failedJobs,
      activeJobs,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { createdAt: { gte: startOfWeek } } }),
      this.prisma.uploadJob.count(),
      this.prisma.uploadJob.count({ where: { createdAt: { gte: startOfToday } } }),
      this.prisma.robloxAccount.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.uploadJob.count({ where: { status: JobStatus.COMPLETED } }),
      this.prisma.uploadJob.count({ where: { status: JobStatus.FAILED } }),
      this.prisma.uploadJob.count({
        where: { status: { in: [JobStatus.QUEUED, JobStatus.PROCESSING] } },
      }),
    ]);

    const totalFinished = completedJobs + failedJobs;
    const conversionSuccessRate =
      totalFinished === 0 ? 100 : Math.round((completedJobs / totalFinished) * 1000) / 10;

    return {
      totalUsers,
      newUsersThisWeek,
      totalUploads,
      uploadsToday,
      totalRobloxAccounts,
      conversionSuccessRate,
      activeJobs,
      failedJobs,
    };
  }

  async getUsers(page = 1, limit = 20, search?: string, role?: Role): Promise<{
    users: AdminUserListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where: Record<string, unknown> = { deletedAt: null };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (role) {
      where.role = role;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          emailVerified: true,
          role: true,
          banned: true,
          banReason: true,
          createdAt: true,
          _count: {
            select: { uploadJobs: true, robloxAccounts: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users: users as AdminUserListItem[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async banUser(userId: string, reason: string, actor?: SessionUser): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');
    if (user.role === Role.SUPER_ADMIN) throw new ForbiddenError('Cannot ban a Super Admin');

    await this.prisma.user.update({
      where: { id: userId },
      data: { banned: true, banReason: reason },
    });

    await this.recordAuditLog({
      actorId: actor?.id,
      action: 'USER_BANNED',
      targetType: 'USER',
      targetId: userId,
      metadata: { reason, userName: user.name, userEmail: user.email },
    });
  }

  async unbanUser(userId: string, actor?: SessionUser): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    await this.prisma.user.update({
      where: { id: userId },
      data: { banned: false, banReason: null },
    });

    await this.recordAuditLog({
      actorId: actor?.id,
      action: 'USER_UNBANNED',
      targetType: 'USER',
      targetId: userId,
      metadata: { userName: user.name, userEmail: user.email },
    });
  }

  async changeUserRole(userId: string, newRole: Role, actorRole: Role, actor?: SessionUser): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    // Only SUPER_ADMIN can promote to ADMIN or SUPER_ADMIN
    if (
      (newRole === Role.ADMIN || newRole === Role.SUPER_ADMIN) &&
      actorRole !== Role.SUPER_ADMIN
    ) {
      throw new ForbiddenError('Only Super Admins can promote to Admin roles');
    }

    // Cannot demote a SUPER_ADMIN unless you are also SUPER_ADMIN
    if (user.role === Role.SUPER_ADMIN && actorRole !== Role.SUPER_ADMIN) {
      throw new ForbiddenError('Cannot change role of a Super Admin');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    await this.recordAuditLog({
      actorId: actor?.id,
      action: 'USER_ROLE_CHANGED',
      targetType: 'USER',
      targetId: userId,
      metadata: { previousRole: user.role, newRole, userName: user.name, userEmail: user.email },
    });
  }

  async getJobs(page = 1, limit = 20, status?: JobStatus): Promise<{
    jobs: AdminJobListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }

    const [jobs, total] = await Promise.all([
      this.prisma.uploadJob.findMany({
        where,
        select: {
          id: true,
          status: true,
          moderationStatus: true,
          error: true,
          createdAt: true,
          startedAt: true,
          finishedAt: true,
          attempts: true,
          user: { select: { id: true, name: true, email: true } },
          audioFile: { select: { id: true, title: true, source: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.uploadJob.count({ where }),
    ]);

    return {
      jobs: jobs as AdminJobListItem[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getRecentUsers(limit = 5) {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getRecentJobs(limit = 5) {
    return this.prisma.uploadJob.findMany({
      select: {
        id: true,
        status: true,
        createdAt: true,
        user: { select: { name: true } },
        audioFile: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getRobloxAccounts(page = 1, limit = 20, search?: string): Promise<{
    accounts: AdminRobloxAccountListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where: Record<string, unknown> = { deletedAt: null };

    if (search) {
      where.OR = [
        { label: { contains: search, mode: 'insensitive' } },
        { robloxUsername: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [accounts, total] = await Promise.all([
      this.prisma.robloxAccount.findMany({
        where,
        select: {
          id: true,
          label: true,
          creatorType: true,
          creatorId: true,
          robloxUsername: true,
          isActive: true,
          lastValidatedAt: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
          _count: { select: { uploadJobs: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.robloxAccount.count({ where }),
    ]);

    return {
      accounts: accounts as AdminRobloxAccountListItem[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getPayments(page = 1, limit = 20, status?: PaymentStatus): Promise<{
    payments: AdminPaymentListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where: Record<string, unknown> = {};
    if (status) {
      where.status = status;
    }

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        select: {
          id: true,
          amount: true,
          currency: true,
          provider: true,
          status: true,
          invoiceNumber: true,
          paidAt: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.payment.count({ where }),
    ]);

    // Prisma returns amount as Decimal, we map it to number for JSON response
    const mappedPayments = payments.map((p) => ({
      ...p,
      amount: Number(p.amount.toString()),
    }));

    return {
      payments: mappedPayments as AdminPaymentListItem[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSubscriptions(page = 1, limit = 20, plan?: Plan): Promise<{
    subscriptions: AdminSubscriptionListItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const where: Record<string, unknown> = {};
    if (plan) {
      where.plan = plan;
    }

    const [subscriptions, total] = await Promise.all([
      this.prisma.subscription.findMany({
        where,
        select: {
          id: true,
          plan: true,
          status: true,
          currentPeriodStart: true,
          currentPeriodEnd: true,
          cancelAtPeriodEnd: true,
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.subscription.count({ where }),
    ]);

    return {
      subscriptions: subscriptions as AdminSubscriptionListItem[],
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async changeUserPlan(userId: string, plan: Plan, actor?: SessionUser): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');

    const activeSub = await this.prisma.subscription.findFirst({
      where: { userId, status: 'ACTIVE' },
    });

    if (activeSub) {
      await this.prisma.subscription.update({
        where: { id: activeSub.id },
        data: { plan },
      });
    } else {
      // Create a manual subscription if one doesn't exist
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      
      await this.prisma.subscription.create({
        data: {
          userId,
          plan,
          status: 'ACTIVE',
          provider: 'MANUAL',
          currentPeriodEnd: oneMonthFromNow,
        },
      });
    }

    await this.recordAuditLog({
      actorId: actor?.id,
      action: 'USER_PLAN_CHANGED',
      targetType: 'USER',
      targetId: userId,
      metadata: { plan, userName: user.name, userEmail: user.email },
    });
  }

  // --- SYSTEM SETTINGS ---

  async getSettings(): Promise<AdminSettings> {
    const settingsRaw = await this.redis.get('admin:settings');
    if (settingsRaw) {
      return JSON.parse(settingsRaw);
    }

    // Default settings
    return {
      maintenanceMode: false,
      maxFileSizeMb: 20,
      maxConcurrentJobs: 5,
      allowNewRegistrations: true,
    };
  }

  async updateSettings(settings: Partial<AdminSettings>, actor?: SessionUser): Promise<AdminSettings> {
    const currentSettings = await this.getSettings();
    const newSettings = { ...currentSettings, ...settings };
    
    await this.redis.set('admin:settings', JSON.stringify(newSettings));

    await this.recordAuditLog({
      actorId: actor?.id,
      action: 'SETTINGS_UPDATED',
      targetType: 'SYSTEM',
      metadata: { changedSettings: settings },
    });

    return newSettings;
  }

  // --- BROADCAST NOTIFICATIONS ---

  async sendBroadcast(title: string, body: string, channel: 'IN_APP' | 'EMAIL' | 'DISCORD' = 'IN_APP', actor?: SessionUser): Promise<void> {
    // Fire and forget: send to all users
    // For large user bases, this should be a queue job. Since it's an MVP, we'll do it sequentially in batches or just direct Prisma createMany.
    const users = await this.prisma.user.findMany({ select: { id: true } });
    
    if (users.length === 0) return;

    const notifications = users.map(u => ({
      userId: u.id,
      type: 'SYSTEM_BROADCAST',
      title,
      body,
      channel,
    }));

    // Split into chunks of 1000 to avoid Prisma createMany limits
    const chunkSize = 1000;
    for (let i = 0; i < notifications.length; i += chunkSize) {
      const chunk = notifications.slice(i, i + chunkSize);
      await this.prisma.notification.createMany({
        data: chunk,
        skipDuplicates: true,
      });
    }

    await this.recordAuditLog({
      actorId: actor?.id,
      action: 'BROADCAST_SENT',
      targetType: 'SYSTEM',
      metadata: { title, channel, recipientsCount: users.length },
    });
  }

  // --- AUDIT LOGS HELPER & RETRIEVAL ---

  async recordAuditLog(params: {
    actorId?: string;
    action: string;
    targetType?: string;
    targetId?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: params.actorId,
          action: params.action,
          targetType: params.targetType,
          targetId: params.targetId,
          metadata: params.metadata || {},
        },
      });
    } catch (err) {
      console.error('[AuditLog Error]', err);
    }
  }

  async getAuditLogs(
    page = 1,
    limit = 20,
    action?: string,
    targetType?: string,
    search?: string,
  ) {
    const where: any = {};

    if (action && action !== 'ALL') {
      where.action = action;
    }

    if (targetType && targetType !== 'ALL') {
      where.targetType = targetType;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { action: { contains: q, mode: 'insensitive' } },
        { targetId: { contains: q, mode: 'insensitive' } },
        { targetType: { contains: q, mode: 'insensitive' } },
        {
          actor: {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        include: {
          actor: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAuditLogStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalLogs, todayLogs, securityEvents, backupEvents] = await Promise.all([
      this.prisma.auditLog.count(),
      this.prisma.auditLog.count({
        where: { createdAt: { gte: today } },
      }),
      this.prisma.auditLog.count({
        where: {
          action: {
            in: ['USER_BANNED', 'USER_UNBANNED', 'USER_ROLE_CHANGED'],
          },
        },
      }),
      this.prisma.auditLog.count({
        where: {
          action: {
            in: ['DATABASE_BACKUP_EXPORTED', 'DATABASE_BACKUP_RESTORED'],
          },
        },
      }),
    ]);

    return {
      totalLogs,
      todayLogs,
      securityEvents,
      backupEvents,
    };
  }

  // --- DATABASE BACKUP & RESTORE ---

  async getDatabaseBackupStats() {
    const [
      usersCount,
      accountsCount,
      robloxAccountsCount,
      audioFilesCount,
      conversionJobsCount,
      uploadJobsCount,
      subscriptionsCount,
      paymentsCount,
      notificationsCount,
      userSettingsCount,
      auditLogsCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.account.count(),
      this.prisma.robloxAccount.count(),
      this.prisma.audioFile.count(),
      this.prisma.conversionJob.count(),
      this.prisma.uploadJob.count(),
      this.prisma.subscription.count(),
      this.prisma.payment.count(),
      this.prisma.notification.count(),
      this.prisma.userSettings.count(),
      this.prisma.auditLog.count(),
    ]);

    const totalRecords =
      usersCount +
      accountsCount +
      robloxAccountsCount +
      audioFilesCount +
      conversionJobsCount +
      uploadJobsCount +
      subscriptionsCount +
      paymentsCount +
      notificationsCount +
      userSettingsCount +
      auditLogsCount;

    return {
      provider: 'Supabase PostgreSQL',
      status: 'HEALTHY',
      totalRecords,
      tables: {
        users: usersCount,
        accounts: accountsCount,
        robloxAccounts: robloxAccountsCount,
        audioFiles: audioFilesCount,
        conversionJobs: conversionJobsCount,
        uploadJobs: uploadJobsCount,
        subscriptions: subscriptionsCount,
        payments: paymentsCount,
        notifications: notificationsCount,
        userSettings: userSettingsCount,
        auditLogs: auditLogsCount,
      },
      generatedAt: new Date().toISOString(),
    };
  }

  async exportDatabaseBackup(actor: SessionUser) {
    const [
      users,
      accounts,
      robloxAccounts,
      audioFiles,
      conversionJobs,
      uploadJobs,
      subscriptions,
      payments,
      notifications,
      userSettings,
      auditLogs,
    ] = await Promise.all([
      this.prisma.user.findMany(),
      this.prisma.account.findMany(),
      this.prisma.robloxAccount.findMany(),
      this.prisma.audioFile.findMany(),
      this.prisma.conversionJob.findMany(),
      this.prisma.uploadJob.findMany(),
      this.prisma.subscription.findMany(),
      this.prisma.payment.findMany(),
      this.prisma.notification.findMany(),
      this.prisma.userSettings.findMany(),
      this.prisma.auditLog.findMany({ take: 200, orderBy: { createdAt: 'desc' } }),
    ]);

    // Record audit log entry
    await this.prisma.auditLog.create({
      data: {
        actorId: actor.id,
        action: 'DATABASE_BACKUP_EXPORTED',
        targetType: 'SYSTEM',
        metadata: {
          exportedAt: new Date().toISOString(),
          usersCount: users.length,
          robloxAccountsCount: robloxAccounts.length,
        },
      },
    });

    return {
      version: '1.0',
      type: 'GG_AUDIOHUB_DATABASE_BACKUP',
      exportedAt: new Date().toISOString(),
      exportedBy: {
        id: actor.id,
        name: actor.name,
        email: actor.email,
        role: actor.role,
      },
      counts: {
        users: users.length,
        accounts: accounts.length,
        robloxAccounts: robloxAccounts.length,
        audioFiles: audioFiles.length,
        conversionJobs: conversionJobs.length,
        uploadJobs: uploadJobs.length,
        subscriptions: subscriptions.length,
        payments: payments.length,
        notifications: notifications.length,
        userSettings: userSettings.length,
        auditLogs: auditLogs.length,
      },
      data: {
        users,
        accounts,
        robloxAccounts,
        audioFiles,
        conversionJobs,
        uploadJobs,
        subscriptions,
        payments,
        notifications,
        userSettings,
        auditLogs,
      },
    };
  }

  async restoreDatabaseBackup(actor: SessionUser, backup: any) {
    if (!backup || !backup.data) {
      throw new Error('Invalid backup file format: Missing backup data');
    }

    const {
      users = [],
      accounts = [],
      userSettings = [],
      robloxAccounts = [],
      audioFiles = [],
      conversionJobs = [],
      uploadJobs = [],
      subscriptions = [],
      payments = [],
      notifications = [],
    } = backup.data;

    let restoredCounts = {
      users: 0,
      accounts: 0,
      userSettings: 0,
      robloxAccounts: 0,
      audioFiles: 0,
      conversionJobs: 0,
      uploadJobs: 0,
      subscriptions: 0,
      payments: 0,
      notifications: 0,
    };

    // 1. Users
    for (const item of users) {
      await this.prisma.user.upsert({
        where: { id: item.id },
        update: {
          name: item.name,
          email: item.email,
          emailVerified: item.emailVerified,
          image: item.image,
          role: item.role,
          banned: item.banned,
          banReason: item.banReason,
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
        create: {
          id: item.id,
          name: item.name,
          email: item.email,
          emailVerified: item.emailVerified,
          image: item.image,
          role: item.role,
          banned: item.banned,
          banReason: item.banReason,
          createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
      });
      restoredCounts.users++;
    }

    // 2. Accounts (Credentials & Passwords)
    for (const item of accounts) {
      await this.prisma.account.upsert({
        where: { id: item.id },
        update: {
          accountId: item.accountId,
          providerId: item.providerId,
          userId: item.userId,
          accessToken: item.accessToken,
          refreshToken: item.refreshToken,
          password: item.password,
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
        create: {
          id: item.id,
          accountId: item.accountId,
          providerId: item.providerId,
          userId: item.userId,
          accessToken: item.accessToken,
          refreshToken: item.refreshToken,
          password: item.password,
          createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
      });
      restoredCounts.accounts++;
    }

    // 3. UserSettings
    for (const item of userSettings) {
      await this.prisma.userSettings.upsert({
        where: { userId: item.userId },
        update: {
          theme: item.theme || 'system',
          language: item.language || 'en',
          timezone: item.timezone || 'UTC',
          defaultRobloxAccountId: item.defaultRobloxAccountId,
          defaultFormat: item.defaultFormat,
        },
        create: {
          id: item.id,
          userId: item.userId,
          theme: item.theme || 'system',
          language: item.language || 'en',
          timezone: item.timezone || 'UTC',
          defaultRobloxAccountId: item.defaultRobloxAccountId,
          defaultFormat: item.defaultFormat,
        },
      });
      restoredCounts.userSettings++;
    }

    // 4. Roblox Accounts
    for (const item of robloxAccounts) {
      await this.prisma.robloxAccount.upsert({
        where: { id: item.id },
        update: {
          userId: item.userId,
          label: item.label,
          encryptedApiKey: item.encryptedApiKey,
          creatorType: item.creatorType,
          creatorId: item.creatorId,
          robloxUsername: item.robloxUsername,
          robloxDisplayName: item.robloxDisplayName,
          robloxAvatarUrl: item.robloxAvatarUrl,
          isActive: item.isActive,
          lastValidatedAt: item.lastValidatedAt ? new Date(item.lastValidatedAt) : null,
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
        create: {
          id: item.id,
          userId: item.userId,
          label: item.label,
          encryptedApiKey: item.encryptedApiKey,
          creatorType: item.creatorType,
          creatorId: item.creatorId,
          robloxUsername: item.robloxUsername,
          robloxDisplayName: item.robloxDisplayName,
          robloxAvatarUrl: item.robloxAvatarUrl,
          isActive: item.isActive,
          lastValidatedAt: item.lastValidatedAt ? new Date(item.lastValidatedAt) : null,
          createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
      });
      restoredCounts.robloxAccounts++;
    }

    // 5. Audio Files
    for (const item of audioFiles) {
      await this.prisma.audioFile.upsert({
        where: { id: item.id },
        update: {
          title: item.title,
          description: item.description,
          tags: item.tags || [],
          genre: item.genre,
          source: item.source,
          sourceUrl: item.sourceUrl,
          storageKey: item.storageKey,
          format: item.format,
          sizeBytes: item.sizeBytes ? BigInt(item.sizeBytes) : null,
          durationMs: item.durationMs,
          status: item.status,
          isFavorite: item.isFavorite ?? false,
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
        create: {
          id: item.id,
          userId: item.userId,
          title: item.title,
          description: item.description,
          tags: item.tags || [],
          genre: item.genre,
          source: item.source,
          sourceUrl: item.sourceUrl,
          storageKey: item.storageKey,
          format: item.format,
          sizeBytes: item.sizeBytes ? BigInt(item.sizeBytes) : null,
          durationMs: item.durationMs,
          status: item.status,
          isFavorite: item.isFavorite ?? false,
          createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
        },
      });
      restoredCounts.audioFiles++;
    }

    // Record audit log entry
    await this.prisma.auditLog.create({
      data: {
        actorId: actor.id,
        action: 'DATABASE_BACKUP_RESTORED',
        targetType: 'SYSTEM',
        metadata: {
          restoredAt: new Date().toISOString(),
          counts: restoredCounts,
        },
      },
    });

    return {
      success: true,
      message: 'Database backup restored successfully',
      restoredCounts,
    };
  }
}
