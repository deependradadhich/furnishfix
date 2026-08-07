import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { prisma } from "@/server/db/client";
import { Button } from "@/components/ui/button";
import { acceptInvitationAction } from "@/features/organizations/actions/accept-invitation";
import { CompanyAdminOnboardingForm } from "@/features/organizations/components/company-admin-onboarding-form";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const session = await getSession();

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { organization: true, companyRole: true, project: true, projectRole: true },
  });

  if (!invitation || invitation.status !== "PENDING" || invitation.expiresAt < new Date()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-sm rounded-card border border-border bg-surface p-8 text-center shadow-card">
          <h1 className="text-h3 font-semibold text-ink">Invitation not found</h1>
          <p className="mt-1 text-small text-ink-muted">
            This invite link is invalid, expired, or has already been used.
          </p>
        </div>
      </div>
    );
  }

  if (invitation.isCompanyAdminInvite) {
    return (
      <CompanyAdminOnboardingForm
        token={token}
        email={invitation.email}
        companyName={invitation.organization.name}
        alreadySignedIn={!!session}
      />
    );
  }

  if (!session) {
    redirect(`/sign-up?redirect=/invite/${token}`);
  }

  const isProjectInvite = !!invitation.project && !!invitation.projectRole;
  const fallbackHref = isProjectInvite ? "/portal" : "/dashboard";

  async function accept() {
    "use server";
    const result = await acceptInvitationAction(token);
    redirect(result.projectId ? `/portal/${result.projectId}` : "/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-sm rounded-card border border-border bg-surface p-8 text-center shadow-card">
        {isProjectInvite ? (
          <>
            <h1 className="text-h3 font-semibold text-ink">Join {invitation.project!.name}</h1>
            <p className="mt-1 text-small text-ink-muted">
              You&apos;ve been invited as {invitation.projectRole!.name} on{" "}
              {invitation.organization.name}&apos;s project.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-h3 font-semibold text-ink">Join {invitation.organization.name}</h1>
            <p className="mt-1 text-small text-ink-muted">
              You&apos;ve been invited as {invitation.companyRole!.name}.
            </p>
          </>
        )}
        <form action={accept} className="mt-6">
          <Button type="submit" className="w-full">
            Accept invitation
          </Button>
        </form>
        <Link href={fallbackHref} className="mt-3 block text-small text-ink-muted hover:text-ink">
          Not now
        </Link>
      </div>
    </div>
  );
}
