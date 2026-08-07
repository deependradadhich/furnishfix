import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
];

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-white">
              <LayoutGrid className="size-4.5" />
            </span>
            <span className="text-h4 font-semibold text-ink">FurnishFix</span>
          </Link>
          <nav className="hidden items-center gap-6 sm:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-body text-ink-secondary transition-colors hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="text-body font-medium text-ink-secondary hover:text-ink">
              Sign in
            </Link>
            <Button asChild size="sm">
              <Link href="/request-demo">Request a Demo</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 text-small text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} FurnishFix. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/pricing" className="hover:text-ink">Pricing</Link>
            <Link href="/about" className="hover:text-ink">About</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
