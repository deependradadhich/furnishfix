"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { PLATFORM_NAV } from "@/config/nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { SignOutMenuItem } from "@/features/auth/components/sign-out-menu-item";
import { cn } from "@/lib/utils";

export function PlatformHeader({
  user,
}: {
  user: { name: string; email: string; image?: string | null };
}) {
  const pathname = usePathname();

  return (
    <header className="flex h-16 shrink-0 items-center gap-6 border-b border-border bg-surface px-6">
      <Link href="/super-admin" className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
          <LayoutGrid className="size-4.5" />
        </span>
        <p className="truncate text-h4 font-semibold text-ink">
          FurnishFix <span className="font-normal text-ink-muted">Platform</span>
        </p>
      </Link>

      <nav className="flex items-center gap-1">
        {PLATFORM_NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-small font-medium transition-colors",
                active ? "bg-primary-soft text-primary" : "text-ink-secondary hover:bg-background hover:text-ink",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/40">
            <Avatar name={user.name} image={user.image} size="sm" status="online" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel className="normal-case tracking-normal">
              <p className="text-body font-medium text-ink">{user.name}</p>
              <p className="text-small text-ink-muted">{user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <SignOutMenuItem />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
