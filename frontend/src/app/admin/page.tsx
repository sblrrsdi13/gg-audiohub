"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, UploadCloud, Database, Server, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface AdminStats {
  totalUsers: number;
  newUsersThisWeek: number;
  totalUploads: number;
  uploadsToday: number;
  totalRobloxAccounts: number;
  conversionSuccessRate: number;
  activeJobs: number;
  failedJobs: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface RecentJob {
  id: string;
  status: string;
  createdAt: string;
  user: { name: string };
  audioFile: { title: string };
}

export default function AdminDashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["admin-stats"],
    queryFn: () => apiFetch("/admin/stats"),
  });

  const { data: recentUsers = [], isLoading: usersLoading } = useQuery<RecentUser[]>({
    queryKey: ["admin-recent-users"],
    queryFn: () => apiFetch("/admin/users/recent"),
  });

  const { data: recentJobs = [], isLoading: jobsLoading } = useQuery<RecentJob[]>({
    queryKey: ["admin-recent-jobs"],
    queryFn: () => apiFetch("/admin/jobs/recent"),
  });

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="h-4 w-24 bg-muted rounded"></CardTitle>
                <div className="h-4 w-4 bg-muted rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted rounded mt-2"></div>
                <p className="h-3 w-32 bg-muted rounded mt-4"></p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Platform Overview</h1>
        <p className="text-muted-foreground">Monitor GG AudioHub system status, users, and conversion jobs.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers?.toLocaleString() || 0}</div>
            <p className="text-xs text-emerald-500 mt-1">
              +{stats?.newUsersThisWeek || 0} this week
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Uploads</CardTitle>
            <UploadCloud className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUploads?.toLocaleString() || 0}</div>
            <p className="text-xs text-emerald-500 mt-1">
              +{stats?.uploadsToday || 0} today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roblox Accounts</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalRobloxAccounts || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Active API keys</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${(stats?.conversionSuccessRate || 0) >= 90 ? 'text-emerald-500' : 'text-amber-500'}`}>
              {stats?.conversionSuccessRate || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.activeJobs || 0} active · {stats?.failedJobs || 0} failed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Jobs</CardTitle>
            <Link href="/admin/jobs" className="text-sm text-primary hover:underline">View All</Link>
          </CardHeader>
          <CardContent>
            {jobsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Activity className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">No jobs yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-1">
                  Upload jobs will appear here when users start uploading.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentJobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-3 rounded-lg bg-card/50">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Activity className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{job.audioFile?.title || "Untitled"}</p>
                        <p className="text-xs text-muted-foreground">
                          {job.user?.name} · {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true, locale: localeId })}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 ml-4">
                      {job.status === "COMPLETED" ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500">
                          <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
                        </Badge>
                      ) : job.status === "FAILED" ? (
                        <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                          <AlertCircle className="mr-1 h-3 w-3" /> Failed
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-amber-500/10 text-amber-500">
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Processing
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
          </CardHeader>
          <CardContent>
            {usersLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : recentUsers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No users yet</div>
            ) : (
              <div className="space-y-4">
                {recentUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-2">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-accent flex items-center justify-center">
                        <span className="text-xs font-bold">{user.name?.substring(0, 2).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">
                      {user.role.toLowerCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-white/5">
              <Link href="/admin/users" className="text-sm text-primary hover:underline block text-center">
                Manage all users
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
