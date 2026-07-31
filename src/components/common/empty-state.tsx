import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  hint,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-background text-ink-muted">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-h4 font-semibold text-ink">{title}</p>
        {description && (
          <p className="max-w-sm text-small text-ink-muted">{description}</p>
        )}
      </div>
      {action}
      {hint && <p className="text-caption text-ink-muted">{hint}</p>}
    </div>
  );
}
