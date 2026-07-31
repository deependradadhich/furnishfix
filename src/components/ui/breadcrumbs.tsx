import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav className={cn("flex items-center gap-1.5 text-small", className)} aria-label="Breadcrumb">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 text-ink-muted" />}
            {item.href && !isLast ? (
              <Link href={item.href} className="text-ink-muted transition-colors hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span className={cn(isLast ? "font-medium text-ink" : "text-ink-muted")}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
