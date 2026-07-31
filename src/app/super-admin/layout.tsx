import { requirePlatformAdmin } from "@/server/auth/platform-session";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  await requirePlatformAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border px-6 py-4">
        <p className="text-small font-semibold text-ink-muted">FurnishFix Platform</p>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
    </div>
  );
}
