import { requirePlatformAdmin } from "@/server/auth/platform-session";

export default async function SuperAdminPage() {
  const { session } = await requirePlatformAdmin();

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-h1 font-bold text-ink">Signed in as Platform Admin</h1>
      <p className="text-body text-ink-muted">{session.user.email}</p>
    </div>
  );
}
