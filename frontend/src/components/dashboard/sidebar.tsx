"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Headphones, LayoutDashboard, Settings, UserCircle, UploadCloud, ChevronDown, Library } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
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

const items = [
  {
    title: "Home",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Upload Audio",
    url: "/dashboard/audio",
    icon: Headphones,
  },
  {
    title: "Riwayat",
    url: "/dashboard/uploads",
    icon: UploadCloud,
  },
  {
    title: "Library",
    url: "/dashboard/library",
    icon: Library,
  },
  {
    title: "Roblox Accounts",
    url: "/dashboard/roblox-accounts",
    icon: UserCircle,
  },
  {
    title: "Settings",
    url: "/dashboard/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <Sidebar className="border-r-0 overflow-x-hidden scrollbar-hide">
      <div className="flex flex-col h-full w-full px-4 pb-4 pt-0 overflow-x-hidden scrollbar-hide">
        <SidebarHeader className="h-auto flex flex-col p-0 mb-0">
          <div className="flex items-center h-16 px-2">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
              <img src="/GG-AudioHub.svg" alt="GG AudioHub Logo" className="h-6 w-6" />
              <span>GG AudioHub</span>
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
                  <SidebarMenuButton className="h-12 w-full px-3 justify-start gap-3 rounded-none bg-transparent hover:bg-transparent data-[state=open]:bg-transparent hover:text-foreground data-[state=open]:text-foreground transition-none border-none outline-none focus:ring-0 active:bg-transparent flex items-center [&[data-state=open]_.chevron-icon]:rotate-180">
                    <Avatar className="h-8 w-8 border-none shrink-0">
                      <AvatarImage src={session?.user?.image || undefined} />
                      <AvatarFallback className="bg-accent text-white">
                        {session?.user?.name?.substring(0, 2).toUpperCase() || "U"}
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
                <DropdownMenuContent align="start" className="w-56 bg-card border-none shadow-lg">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-muted" />
                  <DropdownMenuItem asChild className="hover:bg-accent focus:bg-accent cursor-pointer">
                    <Link href="/dashboard/settings">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="hover:bg-accent focus:bg-accent cursor-pointer">
                    <Link href="/dashboard/settings/billing">Billing</Link>
                  </DropdownMenuItem>
                  {((session?.user as any)?.role === "ADMIN" || (session?.user as any)?.role === "SUPER_ADMIN") && (
                    <>
                      <DropdownMenuSeparator className="bg-muted" />
                      <DropdownMenuItem asChild className="hover:bg-accent focus:bg-accent cursor-pointer text-blue-400 focus:text-blue-400">
                        <Link href="/admin">Admin Panel</Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator className="bg-muted" />
                  <DropdownMenuItem
                    className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                    onClick={async () => {
                      await signOut();
                      window.location.href = "/login";
                    }}
                  >
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
              {items.map((item) => {
                const isActive = pathname === item.url;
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
        <SidebarFooter className="p-0 mt-auto">
          <SidebarMenu className="gap-1 p-0 items-center">
            <SidebarMenuItem className="w-full flex justify-center">
              <SidebarMenuButton 
                asChild 
                className="rounded-lg w-full !h-[40px] px-3 bg-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-white transition-colors border-none shadow-none group"
              >
                <Link href="/dashboard/info" className="flex items-center gap-3">
                  <img src="/GG-AudioHub.svg" alt="Info" className="h-5 w-5 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
                  <span className="text-[14px]">Info</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem className="w-full flex justify-center">
              <SidebarMenuButton 
                asChild 
                className="rounded-lg w-full !h-[40px] px-3 bg-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-white transition-colors border-none shadow-none group"
              >
                <Link href="/dashboard/help" className="flex items-center gap-3">
                  <img src="/GG-AudioHub.svg" alt="Help" className="h-5 w-5 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity" />
                  <span className="text-[14px]">Help</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
}
