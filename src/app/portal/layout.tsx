import { requirePortalSessionOrRedirect } from "@/server/auth/portal-session";
import { PortalHeader } from "@/components/portal/portal-header";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await requirePortalSessionOrRedirect();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PortalHeader user={session.user} />
      <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
    </div>
  );
}
