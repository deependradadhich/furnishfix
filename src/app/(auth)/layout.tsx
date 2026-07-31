import Link from "next/link";
import { LayoutGrid } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
            <LayoutGrid className="size-4.5" />
          </span>
          <span className="text-h4 font-semibold text-ink">FurnishFix</span>
        </Link>
        <div className="rounded-card border border-border bg-surface p-8 shadow-card">
          {children}
        </div>
      </div>
    </div>
  );
}
