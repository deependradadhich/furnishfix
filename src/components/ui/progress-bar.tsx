import { cn } from "@/lib/utils";

function colorForValue(value: number) {
  if (value >= 90) return "bg-success";
  if (value >= 50) return "bg-primary";
  if (value >= 25) return "bg-warning";
  return "bg-danger";
}

export function ProgressBar({
  value,
  size = "md",
  className,
  trackClassName,
}: {
  value: number;
  size?: "sm" | "md";
  className?: string;
  trackClassName?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "w-full overflow-hidden rounded-full bg-border/60",
        size === "sm" ? "h-[3px]" : "h-1.5",
        trackClassName,
      )}
    >
      <div
        className={cn("h-full rounded-full transition-all", colorForValue(clamped), className)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
