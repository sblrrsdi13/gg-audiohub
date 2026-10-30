"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import {
  Shield,
  Search,
  RefreshCw,
  Database,
  UserCheck,
  AlertTriangle,
  History,
  FileCode,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock,
  Settings,
  Megaphone,
  UserX,
  CreditCard
} from "lucide-react";

interface AuditLogItem {
  id: string;
  actorId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: Record<string, any> | null;
  createdAt: string;
  actor: {
    id: string;
    name: string;
    email: string;
    role: string;
    image: string | null;
  } | null;
}

interface AuditLogsResponse {
  logs: AuditLogItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface AuditStats {
  totalLogs: number;
  todayLogs: number;
  securityEvents: number;
  backupEvents: number;
}

export default function AdminAuditPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedAction, setSelectedAction] = useState<string>("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  // Fetch Audit Stats
  const { data: stats, isLoading: statsLoading } = useQuery<AuditStats>({
    queryKey: ["admin-audit-stats"],
    queryFn: () => apiFetch<AuditStats>("/admin/audit/stats"),
  });

  // Fetch Audit Logs with filters
  const {
    data,
    isLoading: logsLoading,
    isRefetching,
    refetch,
  } = useQuery<AuditLogsResponse>({
    queryKey: ["admin-audit-logs", page, selectedAction, search],
    queryFn: () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "15",
      });
      if (selectedAction && selectedAction !== "ALL") {
        params.append("action", selectedAction);
      }
      if (search.trim()) {
        params.append("search", search.trim());
      }
      return apiFetch<AuditLogsResponse>(`/admin/audit?${params.toString()}`);
    },
  });

  const getActionBadge = (action: string) => {
    switch (action) {
      case "USER_BANNED":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 gap-1"><UserX className="h-3 w-3" /> Banned</Badge>;
      case "USER_UNBANNED":
        return <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 gap-1"><UserCheck className="h-3 w-3" /> Unbanned</Badge>;
      case "USER_ROLE_CHANGED":
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 gap-1"><Shield className="h-3 w-3" /> Role Changed</Badge>;
      case "USER_PLAN_CHANGED":
        return <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 gap-1"><CreditCard className="h-3 w-3" /> Plan Changed</Badge>;
      case "SETTINGS_UPDATED":
        return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 gap-1"><Settings className="h-3 w-3" /> Settings Updated</Badge>;
      case "BROADCAST_SENT":
        return <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 gap-1"><Megaphone className="h-3 w-3" /> Broadcast Sent</Badge>;
      case "DATABASE_BACKUP_EXPORTED":
        return <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30 gap-1"><Database className="h-3 w-3" /> Backup Exported</Badge>;
      case "DATABASE_BACKUP_RESTORED":
        return <Badge className="bg-pink-500/20 text-pink-400 border-pink-500/30 gap-1"><Database className="h-3 w-3" /> Backup Restored</Badge>;
      default:
        return <Badge variant="outline">{action}</Badge>;
    }
  };

  return (
    <div className="space-y-6 pb-20 pt-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            Audit Logs & Security History
          </h1>
          <p className="text-muted-foreground text-sm">
            Monitor administrative operations, user role modifications, settings updates, and database snapshots.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={logsLoading || isRefetching}
          className="self-start sm:self-auto gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events Logged</CardTitle>
            <History className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? "..." : (stats?.totalLogs ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Recorded audit history</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Operations Today</CardTitle>
            <Clock className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-400">
              {statsLoading ? "..." : stats?.todayLogs ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Logged within last 24 hours</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security & Role Events</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-400">
              {statsLoading ? "..." : stats?.securityEvents ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Bans, unbans & permission changes</p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Database Events</CardTitle>
            <Database className="h-4 w-4 text-cyan-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-cyan-400">
              {statsLoading ? "..." : stats?.backupEvents ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Snapshots exported & restored</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border-border/60">
        <CardContent className="p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by actor name, email, action, or target ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 h-10 bg-background"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0 hidden sm:block" />
            <select
              value={selectedAction}
              onChange={(e) => {
                setSelectedAction(e.target.value);
                setPage(1);
              }}
              className="h-10 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="ALL">All Actions</option>
              <option value="DATABASE_BACKUP_EXPORTED">Database Backup Exported</option>
              <option value="DATABASE_BACKUP_RESTORED">Database Backup Restored</option>
              <option value="USER_BANNED">User Banned</option>
              <option value="USER_UNBANNED">User Unbanned</option>
              <option value="USER_ROLE_CHANGED">User Role Changed</option>
              <option value="USER_PLAN_CHANGED">User Plan Changed</option>
              <option value="SETTINGS_UPDATED">Settings Updated</option>
              <option value="BROADCAST_SENT">Broadcast Sent</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card className="border-border/60">
        <CardContent className="p-0">
          {logsLoading ? (
            <div className="py-20 text-center text-muted-foreground">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-3 opacity-50" />
              <p>Loading audit logs...</p>
            </div>
          ) : !data?.logs || data.logs.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <Shield className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-base font-medium">No audit logs found</p>
              <p className="text-xs mt-1">Actions performed by administrators will appear here automatically.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-secondary/40 text-muted-foreground text-xs uppercase border-b border-border/50">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Timestamp</th>
                    <th className="px-5 py-3.5 font-semibold">Actor</th>
                    <th className="px-5 py-3.5 font-semibold">Action</th>
                    <th className="px-5 py-3.5 font-semibold">Target</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {data.logs.map((log) => {
                    const createdDate = new Date(log.createdAt);
                    return (
                      <tr key={log.id} className="hover:bg-accent/40 transition-colors">
                        <td className="px-5 py-4 whitespace-nowrap text-xs">
                          <div className="font-medium text-foreground">
                            {formatDistanceToNow(createdDate, { addSuffix: true })}
                          </div>
                          <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                            {createdDate.toLocaleString()}
                          </div>
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          {log.actor ? (
                            <div className="flex items-center gap-2.5">
                              <Avatar className="h-7 w-7">
                                <AvatarImage src={log.actor.image || undefined} />
                                <AvatarFallback className="bg-primary/20 text-primary text-[10px]">
                                  {log.actor.name?.slice(0, 2).toUpperCase() || "A"}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium text-xs text-foreground flex items-center gap-1.5">
                                  {log.actor.name}
                                  <span className="text-[9px] bg-secondary px-1.5 py-0.2 rounded font-mono text-muted-foreground">
                                    {log.actor.role}
                                  </span>
                                </div>
                                <div className="text-[11px] text-muted-foreground">{log.actor.email}</div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">System / Automated</span>
                          )}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap">
                          {getActionBadge(log.action)}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-xs">
                          {log.targetType ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono bg-secondary/80 px-1.5 py-0.5 rounded text-[10px] text-muted-foreground">
                                {log.targetType}
                              </span>
                              {log.targetId && (
                                <span className="font-mono text-[11px] text-foreground truncate max-w-[120px]" title={log.targetId}>
                                  {log.targetId.slice(0, 8)}...
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-[11px]">—</span>
                          )}
                        </td>

                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          {log.metadata && Object.keys(log.metadata).length > 0 ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedLog(log)}
                              className="h-8 gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10"
                            >
                              <FileCode className="h-3.5 w-3.5" />
                              View Payload
                            </Button>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">None</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-border/50 text-xs text-muted-foreground">
              <div>
                Showing page <span className="font-semibold text-foreground">{data.page}</span> of{" "}
                <span className="font-semibold text-foreground">{data.totalPages}</span> ({data.total} total)
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={data.page <= 1}
                  className="h-8 gap-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(p + 1, data.totalPages))}
                  disabled={data.page >= data.totalPages}
                  className="h-8 gap-1"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metadata Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <Card className="max-w-lg w-full border-border bg-[#111216] shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileCode className="h-4 w-4 text-primary" />
                  Audit Log Metadata
                </CardTitle>
                <CardDescription className="text-xs">
                  Event: <span className="text-foreground font-mono">{selectedLog.action}</span>
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedLog(null)}
                className="h-8 w-8 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-xs space-y-1">
                <div className="flex justify-between text-muted-foreground">
                  <span>Log ID:</span>
                  <span className="font-mono text-foreground">{selectedLog.id}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Timestamp:</span>
                  <span className="text-foreground">{new Date(selectedLog.createdAt).toISOString()}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Actor:</span>
                  <span className="text-foreground">{selectedLog.actor?.name || "System"} ({selectedLog.actor?.email || "—"})</span>
                </div>
              </div>

              <div className="rounded-lg bg-black/50 border border-border/60 p-3 font-mono text-[11px] overflow-x-auto max-h-[300px]">
                <pre className="text-emerald-400">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>

              <div className="flex justify-end pt-2">
                <Button variant="secondary" size="sm" onClick={() => setSelectedLog(null)}>
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
