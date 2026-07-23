"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/sidebar";
import { Header } from "@/components/dashboard/header";
import { useSession } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending) {
      if (!session) {
        router.push("/login");
      } else if ((session.user as any)?.role !== "ADMIN" && (session.user as any)?.role !== "SUPER_ADMIN") {
        // Redirect non-admins back to dashboard
        router.push("/dashboard");
      }
    }
  }, [session, isPending, router]);

  if (isPending || !session || ((session.user as any)?.role !== "ADMIN" && (session.user as any)?.role !== "SUPER_ADMIN")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AdminSidebar />
        <SidebarInset>
          <Header />
          <main className="flex-1 flex flex-col p-6 lg:p-8 bg-background relative">
            <div className="flex-1">
              {children}
            </div>
            
            <div className="flex flex-col items-center justify-center pt-4 pb-0 gap-1 mt-auto">
              <div className="flex items-center gap-2 text-muted-foreground opacity-50">
                <img src="/GG-AudioHub.svg" alt="GG AudioHub" className="w-6 h-6 grayscale" />
                <span className="font-bold tracking-tight">GG AudioHub Admin</span>
              </div>
              <p className="text-xs text-muted-foreground/60">
                Created by{" "}
                <a href="https://portofolio-sabilarrusdi.vercel.app" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">
                  sabilarrusdi
                </a>
              </p>
              <p className="text-[10px] text-muted-foreground/40 mt-1">
                &copy; {new Date().getFullYear()} GG AudioHub. All rights reserved.
              </p>
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
