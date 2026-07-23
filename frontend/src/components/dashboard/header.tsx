"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NotificationsDropdown } from "./notifications";

const BREADCRUMB_MAP: Record<string, string> = {
  "dashboard": "Home",
  "audio": "Upload Audio",
  "uploads": "Riwayat",
  "roblox-accounts": "Roblox Accounts",
  "settings": "Settings",
  "info": "Info",
  "help": "Help & Support",
};

export function Header() {
  const pathname = usePathname();
  
  // Very basic breadcrumb generator from pathname
  const paths = pathname.split("/").filter(Boolean);
  
  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center px-6 justify-between bg-background border-b border-white/5">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="h-8 w-8 [&>svg]:size-5" />
        <Breadcrumb>
          <BreadcrumbList className="text-lg font-bold font-heading text-foreground flex items-center">
            {paths.map((path, index) => {
              const href = `/${paths.slice(0, index + 1).join("/")}`;
              const isLast = index === paths.length - 1;
              const title = BREADCRUMB_MAP[path] || (path.charAt(0).toUpperCase() + path.slice(1).replace("-", " "));
              
              return (
                <React.Fragment key={path}>
                  <BreadcrumbItem className="hidden md:flex items-center">
                    {isLast ? (
                      <h1 className="font-bold text-foreground m-0 tracking-tight">{title}</h1>
                    ) : (
                      <BreadcrumbLink href={href} className="text-muted-foreground font-bold tracking-tight">{title}</BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!isLast && (
                    <BreadcrumbSeparator className="hidden md:flex items-center [&>svg]:size-5 mx-2 text-muted-foreground" />
                  )}
                </React.Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        <NotificationsDropdown />
        <ThemeToggle />
      </div>
    </header>
  );
}
