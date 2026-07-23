import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <main className="flex-1 flex flex-col p-6 lg:p-8 bg-background relative">
          <div className="flex-1">
            {children}
          </div>
          
          <div className="flex flex-col items-center justify-center pt-4 pb-0 gap-1 mt-auto">
            <div className="flex items-center gap-2 text-muted-foreground opacity-50">
              <img src="/GG-AudioHub.svg" alt="GG AudioHub" className="w-6 h-6 grayscale" />
              <span className="font-bold tracking-tight">GG AudioHub</span>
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
  );
}
