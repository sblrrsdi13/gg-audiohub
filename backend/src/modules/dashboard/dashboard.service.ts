import { Injectable } from '@nestjs/common';
import { JobStatus, ModerationStatus } from '../../generated/prisma/enums';
import { PrismaService } from '../../prisma/prisma.service';

export interface DashboardStats {
  totalUploads: number;
  uploadsToday: number;
  pending: number;
  approved: number;
  rejected: number;
  failed: number;
  successRate: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(userId: string): Promise<DashboardStats> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalUploads, uploadsToday, pending, approved, rejected, failed] = await Promise.all([
      this.prisma.uploadJob.count({ where: { userId } }),
      this.prisma.uploadJob.count({ where: { userId, createdAt: { gte: startOfToday } } }),
      this.prisma.uploadJob.count({
        where: { userId, moderationStatus: ModerationStatus.PENDING },
      }),
      this.prisma.uploadJob.count({
        where: { userId, moderationStatus: ModerationStatus.APPROVED },
      }),
      this.prisma.uploadJob.count({
        where: { userId, moderationStatus: ModerationStatus.REJECTED },
      }),
      this.prisma.uploadJob.count({ where: { userId, status: JobStatus.FAILED } }),
    ]);

    return {
      totalUploads,
      uploadsToday,
      pending,
      approved,
      rejected,
      failed,
      successRate: totalUploads === 0 ? 0 : Math.round((approved / totalUploads) * 100),
    };
  }
}
