"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export interface RouteTab {
  label: string;
  href: string;
  count?: number;
  exact?: boolean;
}

export function RouteTabs({ tabs }: { tabs: RouteTab[] }) {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-6 overflow-x-auto border-b border-border">
      {tabs.map((tab) => {
        const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "relative -mb-px flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-1 py-3 text-body font-medium whitespace-nowrap text-ink-muted transition-colors hover:text-ink-secondary",
              active && "border-primary text-primary",
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "rounded-badge px-1.5 py-0.5 text-caption",
                  active ? "bg-primary-soft text-primary" : "bg-background text-ink-muted",
                )}
              >
                {tab.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
