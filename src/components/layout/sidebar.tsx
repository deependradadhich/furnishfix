"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ChevronsLeft, ChevronsRight } from "lucide-react";
import { WORKSPACE_NAV } from "@/config/nav";
import { useUIStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

export function Sidebar({
  organizationName,
  organizationLogoUrl,
}: {
  organizationName: string;
  organizationLogoUrl?: string | null;
}) {
  const pathname = usePathname();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 md:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-border px-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
          <LayoutGrid className="size-4.5" />
        </span>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-h4 font-semibold text-ink">FurnishFix</p>
            <div className="flex items-center gap-1.5">
              {organizationLogoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={organizationLogoUrl}
                  alt=""
                  className="size-3.5 shrink-0 rounded-sm object-contain"
                />
              )}
              <p className="truncate text-caption text-ink-muted">{organizationName}</p>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {WORKSPACE_NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-body font-medium transition-colors",
                active
                  ? "bg-primary-soft text-primary"
                  : "text-ink-secondary hover:bg-background hover:text-ink",
              )}
            >
              <item.icon className="size-4.5 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border">
        <button
          onClick={toggleSidebar}
          className="flex w-full items-center gap-2 px-4 py-3 text-small text-ink-muted transition-colors hover:text-ink"
        >
          {collapsed ? <ChevronsRight className="size-4" /> : <ChevronsLeft className="size-4" />}
          {!collapsed && "Collapse"}
        </button>
        {!collapsed && (
          <p className="pb-3 text-center text-caption text-ink-muted">Powered by FurnishFix</p>
        )}
      </div>
    </aside>
  );
}
