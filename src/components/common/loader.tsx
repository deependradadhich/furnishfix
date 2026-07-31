import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Loader({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-2 py-10 text-ink-muted", className)}>
      <Loader2 className="size-4 animate-spin" />
      {label && <span className="text-small">{label}</span>}
    </div>
  );
}
