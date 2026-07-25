"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Activity, CheckCircle2, AlertCircle, Loader2, Clock, Music,
} from "lucide-react";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface JobItem {
  id: string;
  status: string;
  moderationStatus: string;
  error: string | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  attempts: number;
  user: { id: string; name: string; email: string };
  audioFile: { id: string; title: string; source: string };
}

interface JobsResponse {
  jobs: JobItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const statusColors: Record<string, string> = {
  QUEUED: "bg-gray-500/10 text-gray-400",
  PROCESSING: "bg-amber-500/10 text-amber-500",
  COMPLETED: "bg-emerald-500/10 text-emerald-500",
  FAILED: "bg-red-500/10 text-red-500",
  CANCELLED: "bg-gray-500/10 text-gray-500",
};

const statusIcons: Record<string, React.ReactNode> = {
  QUEUED: <Clock className="mr-1 h-3 w-3" />,
  PROCESSING: <Loader2 className="mr-1 h-3 w-3 animate-spin" />,
  COMPLETED: <CheckCircle2 className="mr-1 h-3 w-3" />,
  FAILED: <AlertCircle className="mr-1 h-3 w-3" />,
  CANCELLED: <AlertCircle className="mr-1 h-3 w-3" />,
};

const moderationColors: Record<string, string> = {
  UNKNOWN: "bg-gray-500/10 text-gray-400",
  PENDING: "bg-amber-500/10 text-amber-400",
  APPROVED: "bg-emerald-500/10 text-emerald-400",
  REJECTED: "bg-red-500/10 text-red-400",
  DELETED: "bg-red-500/10 text-red-600",
  APPEALED: "bg-blue-500/10 text-blue-400",
};

export default function AdminJobsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data, isLoading } = useQuery<JobsResponse>({
    queryKey: ["admin-jobs", page, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (statusFilter !== "all") params.set("status", statusFilter);
      return apiFetch(`/admin/jobs?${params.toString()}`);
    },
  });

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
            <Activity className="h-8 w-8" />
            Jobs & Uploads
          </h1>
          <p className="text-muted-foreground">
            {data?.total || 0} total jobs across all users
          </p>
        </div>

        <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="QUEUED">Queued</SelectItem>
            <SelectItem value="PROCESSING">Processing</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="FAILED">Failed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="border-none shadow-none overflow-hidden bg-transparent rounded-none">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Audio</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">User</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Source</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Moderation</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Attempts</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Created</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                    </td>
                  </tr>
                ) : !data?.jobs?.length ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                      No jobs found
                    </td>
                  </tr>
                ) : (
                  data.jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-white/[0.02] transition-colors bg-[#0f1115]">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3 text-gray-200">
                          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Music className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium truncate max-w-[180px]">{job.audioFile?.title || "Untitled"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div>
                          <p className="font-medium text-[13px] text-gray-200">{job.user?.name}</p>
                          <p className="text-[12px] text-gray-400">{job.user?.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <Badge variant="outline" className="text-[12px] capitalize">
                          {job.audioFile?.source?.toLowerCase().replace("_", " ") || "unknown"}
                        </Badge>
                      </td>
                      <td className="px-6 py-5">
                        <Badge className={`${statusColors[job.status] || ""} capitalize`}>
                          {statusIcons[job.status]}
                          {job.status.toLowerCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-5">
                        <Badge className={`${moderationColors[job.moderationStatus] || ""} capitalize`}>
                          {job.moderationStatus.toLowerCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-5 text-gray-400">{job.attempts}</td>
                      <td className="px-6 py-5 text-gray-400 text-[12px]">
                        {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true, locale: localeId })}
                      </td>
                      <td className="px-6 py-5">
                        {job.error ? (
                          <span className="text-[12px] text-red-400 truncate max-w-[200px] block" title={job.error}>
                            {job.error.substring(0, 60)}...
                          </span>
                        ) : (
                          <span className="text-[12px] text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data && data.totalPages > 1 && (
            <div className="p-4 border-t border-border/30">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground order-2 sm:order-1">
                  Showing {((data.page - 1) * data.limit) + 1} - {Math.min(data.page * data.limit, data.total)} of {data.total}
                </p>
                <div className="order-1 sm:order-2 w-full sm:w-auto flex justify-center sm:justify-end">
                  <DataTablePagination 
                    totalItems={data.total}
                    itemsPerPage={data.limit}
                    currentPage={page}
                    setCurrentPage={setPage}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
