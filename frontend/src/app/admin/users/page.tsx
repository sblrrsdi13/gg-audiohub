"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Users, Search, Ban, ShieldCheck, ChevronLeft, ChevronRight, Loader2, MoreHorizontal, Shield,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface UserItem {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role: string;
  banned: boolean;
  banReason: string | null;
  createdAt: string;
  _count: {
    uploadJobs: number;
    robloxAccounts: number;
  };
}

interface UsersResponse {
  users: UserItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const ROLES = ["GUEST", "MEMBER", "PREMIUM", "MODERATOR", "ADMIN", "SUPER_ADMIN"];

const roleBadgeColors: Record<string, string> = {
  GUEST: "bg-gray-500/10 text-gray-400",
  MEMBER: "bg-blue-500/10 text-blue-400",
  PREMIUM: "bg-amber-500/10 text-amber-400",
  MODERATOR: "bg-purple-500/10 text-purple-400",
  ADMIN: "bg-red-500/10 text-red-400",
  SUPER_ADMIN: "bg-rose-500/10 text-rose-400",
};

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banTarget, setBanTarget] = useState<UserItem | null>(null);
  const [banReason, setBanReason] = useState("");

  const { data, isLoading } = useQuery<UsersResponse>({
    queryKey: ["admin-users", page, search],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", "15");
      if (search) params.set("search", search);
      return apiFetch(`/admin/users?${params.toString()}`);
    },
  });

  const banMutation = useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      apiFetch(`/admin/users/${userId}/ban`, { method: "PATCH", body: JSON.stringify({ reason }), headers: { "Content-Type": "application/json" } }),
    onSuccess: () => {
      toast.success("User has been banned");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setBanDialogOpen(false);
      setBanTarget(null);
      setBanReason("");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to ban user"),
  });

  const unbanMutation = useMutation({
    mutationFn: (userId: string) =>
      apiFetch(`/admin/users/${userId}/unban`, { method: "PATCH" }),
    onSuccess: () => {
      toast.success("User has been unbanned");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to unban user"),
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiFetch(`/admin/users/${userId}/role`, { method: "PATCH", body: JSON.stringify({ role }), headers: { "Content-Type": "application/json" } }),
    onSuccess: () => {
      toast.success("User role updated");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to change role"),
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
            <Users className="h-8 w-8" />
            Users Management
          </h1>
          <p className="text-muted-foreground">
            {data?.total || 0} total users registered
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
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
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">User</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Role</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Uploads</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Roblox Accounts</th>
                  <th className="px-6 py-4 text-left font-medium text-blue-500 uppercase tracking-wide">Joined</th>
                  <th className="px-6 py-4 text-right font-medium text-blue-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
                    </td>
                  </tr>
                ) : !data?.users?.length ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      No users found
                    </td>
                  </tr>
                ) : (
                  data.users.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors bg-[#0f1115]">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3 text-gray-200">
                          <div className="h-9 w-9 rounded-full bg-accent flex items-center justify-center shrink-0">
                            <span className="text-[12px] font-bold">
                              {user.name?.substring(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[13px] truncate">{user.name}</p>
                            <p className="text-[12px] text-gray-400 truncate">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <Badge className={`${roleBadgeColors[user.role] || "bg-gray-500/10 text-gray-400"} capitalize`}>
                          {user.role.toLowerCase().replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-6 py-5">
                        {user.banned ? (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-500">
                            <Ban className="mr-1 h-3 w-3" /> Banned
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-500">
                            <ShieldCheck className="mr-1 h-3 w-3" /> Active
                          </Badge>
                        )}
                      </td>
                      <td className="px-6 py-5 text-gray-400">{user._count?.uploadJobs || 0}</td>
                      <td className="px-6 py-5 text-gray-400">{user._count?.robloxAccounts || 0}</td>
                      <td className="px-6 py-5 text-gray-400 text-[12px]">
                        {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true, locale: localeId })}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>
                                <Shield className="mr-2 h-4 w-4" />
                                Change Role
                              </DropdownMenuSubTrigger>
                              <DropdownMenuSubContent>
                                {ROLES.map((role) => (
                                  <DropdownMenuItem
                                    key={role}
                                    disabled={user.role === role}
                                    onClick={() => roleMutation.mutate({ userId: user.id, role })}
                                    className="capitalize"
                                  >
                                    {role.toLowerCase().replace("_", " ")}
                                    {user.role === role && " (current)"}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuSubContent>
                            </DropdownMenuSub>

                            <DropdownMenuSeparator />
                            
                            {user.banned ? (
                              <DropdownMenuItem
                                onClick={() => unbanMutation.mutate(user.id)}
                                className="text-emerald-500 focus:text-emerald-500"
                              >
                                <ShieldCheck className="mr-2 h-4 w-4" />
                                Unban User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => {
                                  setBanTarget(user);
                                  setBanDialogOpen(true);
                                }}
                                className="text-red-500 focus:text-red-500"
                              >
                                <Ban className="mr-2 h-4 w-4" />
                                Ban User
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-border/30">
              <p className="text-sm text-muted-foreground">
                Showing {((data.page - 1) * data.limit) + 1} - {Math.min(data.page * data.limit, data.total)} of {data.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ban Dialog */}
      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription>
              Are you sure you want to ban <strong>{banTarget?.name}</strong> ({banTarget?.email})?
              They will no longer be able to access GG AudioHub.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium">Reason</label>
            <Input
              placeholder="Enter ban reason..."
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (banTarget) {
                  banMutation.mutate({ userId: banTarget.id, reason: banReason });
                }
              }}
              disabled={banMutation.isPending}
            >
              {banMutation.isPending ? "Banning..." : "Ban User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
