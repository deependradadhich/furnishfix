"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

export function TabsList({
  className,
  variant = "line",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & { variant?: "line" | "pill" }) {
  return (
    <TabsPrimitive.List
      data-variant={variant}
      className={cn(
        "flex items-center",
        variant === "line" ? "gap-6 border-b border-border" : "gap-1 rounded-badge bg-background p-1 w-fit",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  variant = "line",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & { variant?: "line" | "pill" }) {
  if (variant === "pill") {
    return (
      <TabsPrimitive.Trigger
        className={cn(
          "rounded-badge px-3.5 py-1.5 text-small font-medium text-ink-secondary transition-colors",
          "data-[state=active]:bg-surface data-[state=active]:text-ink data-[state=active]:shadow-card",
          className,
        )}
        {...props}
      />
    );
  }
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "relative -mb-px border-b-2 border-transparent px-1 py-3 text-body font-medium text-ink-muted transition-colors",
        "hover:text-ink-secondary",
        "data-[state=active]:border-primary data-[state=active]:text-primary",
        className,
      )}
      {...props}
    />
  );
}
