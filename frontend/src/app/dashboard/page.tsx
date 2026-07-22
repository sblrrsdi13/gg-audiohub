"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Headphones, CheckCircle, Clock, XCircle, Activity, BarChart3, UserCircle, UploadCloud, Music, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useAudioJobs } from "@/hooks/use-audio-jobs";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface DashboardStats {
  totalUploads: number;
  uploadsToday: number;
  pending: number;
  approved: number;
  rejected: number;
  failed: number;
  successRate: number;
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: () => apiFetch("/dashboard/stats"),
  });

  const { getJobs } = useAudioJobs();
  const { data: history = [], isLoading: historyLoading } = getJobs;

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

  const recentJobs = history.slice(0, 5);

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Uploads
            </CardTitle>
            <Headphones className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUploads || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.uploadsToday || 0} hari ini
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Success Rate
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.successRate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Dari upload yang selesai
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Disetujui
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.approved || 0}</div>
            <p className="text-xs text-muted-foreground">
              Oleh moderasi Roblox
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending / Gagal
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.pending || 0} / {stats?.failed || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Menunggu review atau error
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Aktivitas Terkini</CardTitle>
            <Link href="/dashboard/uploads" className="text-sm text-primary hover:underline">
              Lihat Semua
            </Link>
          </CardHeader>
          <CardContent>
            {historyLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">Belum ada aktivitas</h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-1">
                  Saat kamu mengupload audio, riwayat terbarumu akan muncul di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentJobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-3 rounded-lg bg-card/50">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Music className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate" title={job.filename}>
                          {job.filename}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(job.date), { addSuffix: true, locale: localeId })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="shrink-0 ml-4">
                      {job.status === "COMPLETED" ? (
                        <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20">
                          <CheckCircle2 className="mr-1 h-3 w-3" /> Sukses
                        </Badge>
                      ) : job.status === "FAILED" ? (
                        <Badge variant="secondary" className="bg-destructive/10 text-destructive hover:bg-destructive/20">
                          <AlertCircle className="mr-1 h-3 w-3" /> Gagal
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 hover:bg-amber-500/20">
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" /> Proses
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
            <CardTitle>Aksi Cepat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm">
              <p className="mb-4">Mulai dengan mengkoneksikan akun Roblox dan mengupload audio pertamamu.</p>
              
              <div className="space-y-2">
                <Link href="/dashboard/roblox-accounts" className="flex items-center gap-3 p-3 rounded-md hover:bg-accent transition-colors">
                  <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                    <UserCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Koneksi Akun Roblox</p>
                    <p className="text-xs text-muted-foreground">Tambah atau kelola API Key</p>
                  </div>
                </Link>
                
                <Link href="/dashboard/audio" className="flex items-center gap-3 p-3 rounded-md hover:bg-accent transition-colors">
                  <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                    <UploadCloud className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Upload Audio</p>
                    <p className="text-xs text-muted-foreground">Konversi audio ke Roblox</p>
                  </div>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
