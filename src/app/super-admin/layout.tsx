import { requirePlatformAdmin } from "@/server/auth/platform-session";
import { PlatformHeader } from "@/components/platform/platform-header";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const { session } = await requirePlatformAdmin();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PlatformHeader user={session.user} />
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
    </div>
  );
}
