"use client";

import { Bell, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { SignOutMenuItem } from "@/features/auth/components/sign-out-menu-item";

export function TopBar({ user }: { user: { name: string; email: string; image?: string | null } }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-surface px-6">
      <button
        onClick={() => window.dispatchEvent(new CustomEvent("furnishfix:open-command-palette"))}
        className="flex h-10 flex-1 max-w-md items-center gap-2 rounded-input border border-border bg-background px-3 text-small text-ink-muted transition-colors hover:border-primary/40"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search projects, rooms, files…</span>
        <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-caption text-ink-muted">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button className="relative flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-background hover:text-ink">
          <Bell className="size-4.5" />
        </button>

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
            <DropdownMenuItem asChild>
              <a href="/settings">Settings</a>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <SignOutMenuItem />
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
