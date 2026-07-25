"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Key, Search, Loader2, CheckCircle2, AlertCircle, Clock
} from "lucide-react";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface RobloxAccount {
  id: string;
  label: string;
  creatorType: string;
  creatorId: string;
  robloxUsername: string | null;
  isActive: boolean;
  lastValidatedAt: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
  _count: { uploadJobs: number };
}

interface RobloxAccountsResponse {
  accounts: RobloxAccount[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function AdminRobloxAccountsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading } = useQuery<RobloxAccountsResponse>({
    queryKey: ["admin-roblox-accounts", page, search],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "10");
      if (search) params.set("search", search);
      return apiFetch(`/admin/roblox-accounts?${params.toString()}`);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div className="space-y-6 pb-20 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
            <Key className="h-8 w-8" />
            Roblox Accounts Monitoring
          </h1>
          <p className="text-muted-foreground">
            {data?.total || 0} API keys configured across the platform.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search label, username..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 w-[280px]"
            />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
      </div>

      <Card className="border-none shadow-none overflow-hidden bg-transparent rounded-none">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Key Label</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">User</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Creator Info</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Jobs Count</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Last Validated</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Added On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                    </td>
                  </tr>
                ) : !data?.accounts?.length ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No accounts found
                    </td>
                  </tr>
                ) : (
                  data.accounts.map((account) => (
                    <tr key={account.id} className="hover:bg-white/[0.02] transition-colors bg-[#0f1115]">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3 text-gray-200">
                          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <Key className="h-4 w-4 text-primary" />
                          </div>
                          <span className="font-medium truncate max-w-[150px]">{account.label}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div>
                          <p className="font-medium text-[13px] text-gray-200 truncate max-w-[150px]">{account.user?.name}</p>
                          <p className="text-[12px] text-gray-400 truncate max-w-[150px]">{account.user?.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div>
                          <p className="font-medium text-[13px] text-gray-200 truncate max-w-[150px]">
                            {account.robloxUsername || account.creatorId}
                          </p>
                          <p className="text-[12px] text-gray-400 capitalize">{account.creatorType.toLowerCase()}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        {account.isActive ? (
                          <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500">
                            <CheckCircle2 className="mr-1 h-3 w-3" /> Active
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-500">
                            <AlertCircle className="mr-1 h-3 w-3" /> Inactive
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-5 text-gray-400">{account._count?.uploadJobs || 0}</td>
                      <td className="px-6 py-5 text-gray-400 text-[12px]">
                        {account.lastValidatedAt ? (
                          <span className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />
                            {formatDistanceToNow(new Date(account.lastValidatedAt), { addSuffix: true, locale: localeId })}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-6 py-5 text-gray-400 text-[12px]">
                        {formatDistanceToNow(new Date(account.createdAt), { addSuffix: true, locale: localeId })}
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
