import { Injectable, Inject } from '@nestjs/common';
import { REDIS_CLIENT } from '../../redis/redis.module';
import Redis from 'ioredis';
import { JobStatus, ModerationStatus, Role, Plan, PaymentStatus } from '../../generated/prisma/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { ForbiddenError, NotFoundError } from '../../common/errors';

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

  async banUser(userId: string, reason: string): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User not found');
    if (user.role === Role.SUPER_ADMIN) throw new ForbiddenError('Cannot ban a Super Admin');

    await this.prisma.user.update({
      where: { id: userId },
      data: { banned: true, banReason: reason },
    });
  }

  async unbanUser(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { banned: false, banReason: null },
    });
  }

  async changeUserRole(userId: string, newRole: Role, actorRole: Role): Promise<void> {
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

  async changeUserPlan(userId: string, plan: Plan): Promise<void> {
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

  async updateSettings(settings: Partial<AdminSettings>): Promise<AdminSettings> {
    const currentSettings = await this.getSettings();
    const newSettings = { ...currentSettings, ...settings };
    
    await this.redis.set('admin:settings', JSON.stringify(newSettings));
    return newSettings;
  }

  // --- BROADCAST NOTIFICATIONS ---

  async sendBroadcast(title: string, body: string, channel: 'IN_APP' | 'EMAIL' | 'DISCORD' = 'IN_APP'): Promise<void> {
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
  }
}
