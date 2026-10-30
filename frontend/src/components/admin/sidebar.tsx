"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Activity, CreditCard, Shield, ChevronDown, LogOut, Key, Settings, Database } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSession, signOut } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const adminItems = [
  {
    title: "Overview",
    url: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Users Management",
    url: "/admin/users",
    icon: Users,
  },
  {
    title: "Jobs & Uploads",
    url: "/admin/jobs",
    icon: Activity,
  },
  {
    title: "Roblox Accounts",
    url: "/admin/roblox-accounts",
    icon: Key,
  },
  {
    title: "Billing & Plans",
    url: "/admin/billing",
    icon: CreditCard,
  },
  {
    title: "Database Backup",
    url: "/admin/backup",
    icon: Database,
  },
  {
    title: "System Settings",
    url: "/admin/settings",
    icon: Settings,
  },
  {
    title: "Audit Logs",
    url: "/admin/audit",
    icon: Shield,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <Sidebar className="border-r-0 bg-[#09090b] overflow-x-hidden scrollbar-hide">
      <div className="flex flex-col h-full w-full px-4 pb-4 pt-0 overflow-x-hidden scrollbar-hide">
        <SidebarHeader className="h-auto flex flex-col p-0 mb-0">
          <div className="flex items-center h-16 px-2">
            <Link href="/admin" className="flex items-center gap-2 font-bold text-lg text-white whitespace-nowrap">
              <img src="/GG-AudioHub.svg" alt="GG AudioHub Logo" className="h-6 w-6 shrink-0" />
              <div className="flex items-center">
                <span>GG AudioHub</span>
                <span className="text-blue-500 text-[10px] ml-1.5 bg-blue-500/10 px-1.5 py-0.5 rounded font-semibold tracking-wider">ADMIN</span>
              </div>
            </Link>
          </div>
        </SidebarHeader>
        
        <SidebarContent className="p-0">
          <SidebarGroup className="p-0">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1 p-0 items-center">
              <SidebarMenuItem className="w-full flex justify-center mb-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                  <SidebarMenuButton className="h-12 w-full px-3 justify-start gap-3 rounded-none bg-transparent hover:bg-transparent data-[state=open]:bg-transparent hover:text-white data-[state=open]:text-white transition-none border-none outline-none focus:ring-0 active:bg-transparent flex items-center [&[data-state=open]_.chevron-icon]:rotate-180">
                    <Avatar className="h-8 w-8 border-none shrink-0">
                      <AvatarImage src={session?.user?.image || undefined} />
                      <AvatarFallback className="bg-accent text-white">
                        {session?.user?.name?.substring(0, 2).toUpperCase() || "A"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col items-start text-sm flex-1 min-w-0">
                      <span className="font-medium text-white truncate w-full">
                        {session?.user?.name}
                      </span>
                      <span className="text-xs text-muted-foreground truncate w-full">
                        {session?.user?.email}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 chevron-icon transition-transform duration-200" />
                  </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56 bg-[#111216] border-white/10 text-white shadow-lg">
                    <DropdownMenuLabel>Admin Account</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem asChild className="hover:bg-white/10 cursor-pointer">
                      <Link href="/dashboard">Back to Dashboard</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-400 focus:text-red-400 focus:bg-red-400/10 cursor-pointer"
                      onClick={() => signOut({ 
                        fetchOptions: { 
                          onSuccess: () => {
                            window.location.href = "/";
                          } 
                        } 
                      })}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
              
              <div className="w-full h-[1px] bg-border mb-2" />

              {adminItems.map((item) => {
                const isActive = pathname === item.url || (pathname.startsWith(`${item.url}/`) && item.url !== '/admin');
                
                return (
                  <SidebarMenuItem key={item.title} className="w-full flex justify-center">
                    <SidebarMenuButton 
                      asChild 
                      isActive={isActive}
                      className={isActive 
                        ? "rounded-lg w-full !h-[40px] px-3 bg-sidebar-accent text-white font-medium transition-colors border-none"
                        : "rounded-lg w-full !h-[40px] px-3 bg-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-white transition-colors border-none shadow-none"
                      }
                    >
                      <Link href={item.url} className="flex items-center gap-3">
                        <item.icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-white' : 'text-muted-foreground'}`} />
                        <span className="text-[14px]">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </div>
    </Sidebar>
  );
}
