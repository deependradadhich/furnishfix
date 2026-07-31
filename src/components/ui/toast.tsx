"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { useToastStore, type ToastItem, type ToastVariant } from "@/stores/toast-store";
import { cn } from "@/lib/utils";

const ICON: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  danger: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const COLOR: Record<ToastVariant, string> = {
  success: "text-success",
  danger: "text-danger",
  warning: "text-warning",
  info: "text-info",
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const Icon = ICON[toast.variant];

  useEffect(() => {
    const timer = setTimeout(() => dismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, dismiss]);

  return (
    <div className="animate-in slide-in-from-bottom-2 fade-in flex w-80 items-start gap-3 rounded-card border border-border bg-surface p-4 shadow-elevated">
      <Icon className={cn("mt-0.5 size-4.5 shrink-0", COLOR[toast.variant])} />
      <div className="flex-1 min-w-0">
        <p className="text-body font-medium text-ink">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-small text-ink-muted">{toast.description}</p>
        )}
      </div>
      <button
        onClick={() => dismiss(toast.id)}
        className="text-ink-muted hover:text-ink"
        aria-label="Dismiss"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} />
      ))}
    </div>
  );
}
