"use client";

import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { SignOutMenuItem } from "@/features/auth/components/sign-out-menu-item";

export function PortalHeader({
  user,
}: {
  user: { name: string; email: string; image?: string | null };
}) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-surface px-6">
      <Link href="/portal" className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
          <LayoutGrid className="size-4.5" />
        </span>
        <p className="truncate text-h4 font-semibold text-ink">FurnishFix</p>
      </Link>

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
