"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { Toaster } from "@/components/ui/sonner";
import { MaintenanceProvider } from "./maintenance-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MaintenanceProvider>
        {children}
      </MaintenanceProvider>
      <Toaster />
    </QueryClientProvider>
  );
}
