import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export interface RobloxAccount {
  id: string;
  label: string;
  universeId: string;
  creatorType: "USER" | "GROUP";
  creatorId: string;
  robloxUsername?: string | null;
  robloxAvatarUrl?: string | null;
  isActive: boolean;
  lastValidatedAt: string | null;
  createdAt: string;
  stats?: {
    totalAudio: number;
    approvedAudio: number;
    rejectedAudio: number;
  };
}

export function useRobloxAccounts() {
  return useQuery<RobloxAccount[]>({
    queryKey: ["roblox-accounts"],
    queryFn: () => apiFetch("/roblox-accounts"),
  });
}

export function useCreateRobloxAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      label: string;
      apiKey: string;
      creatorType: "USER" | "GROUP";
      creatorId: string;
    }) => apiFetch("/roblox-accounts", {
      method: "POST",
      body: JSON.stringify(data),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roblox-accounts"] });
      toast.success("Account added successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to add account");
    },
  });
}

export function useUpdateRobloxAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, apiKey }: { id: string, apiKey: string }) => apiFetch(`/roblox-accounts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ apiKey }),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roblox-accounts"] });
      toast.success("Account API Key updated successfully");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update account");
    },
  });
}

export function useDeleteRobloxAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiFetch(`/roblox-accounts/${id}`, {
      method: "DELETE",
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roblox-accounts"] });
      toast.success("Account removed");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to remove account");
    },
  });
}

export function useValidateRobloxAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiFetch<{ valid: boolean; error?: string }>(`/roblox-accounts/${id}/validate`, {
      method: "POST",
    }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["roblox-accounts"] });
      if (data.valid) {
        toast.success("Account validated successfully");
      } else {
        toast.error(data.error || "Validation failed");
      }
    },
    onError: (error: any) => {
      toast.error(error.message || "Validation request failed");
    },
  });
}
