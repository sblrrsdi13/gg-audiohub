"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Shield, Bell, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const settingsNavItems = [
  {
    title: "Profile",
    href: "/dashboard/settings",
    icon: User,
  },
  {
    title: "Preferences",
    href: "/dashboard/settings/preferences",
    icon: Settings,
  },
  {
    title: "Security",
    href: "/dashboard/settings/security",
    icon: Shield,
  },
  {
    title: "Notifications",
    href: "/dashboard/settings/notifications",
    icon: Bell,
    disabled: true,
  },
];

export function SettingsSidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex space-x-2 lg:flex-col lg:space-x-0 lg:space-y-1">
      {settingsNavItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.disabled ? "#" : item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors relative",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
              item.disabled && "opacity-50 cursor-not-allowed pointer-events-none"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.title}</span>
            {item.disabled && (
              <span className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                Soon
              </span>
            )}
            {isActive && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-md hidden lg:block" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
