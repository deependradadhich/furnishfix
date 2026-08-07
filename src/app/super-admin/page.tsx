import type { Metadata } from "next";
import Link from "next/link";
import { requirePlatformAdmin } from "@/server/auth/platform-session";
import { getPlatformStats, getDemoRequests } from "@/server/platform/service";
import { Card } from "@/components/ui/card";
import { DemoRequestStatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { formatDate } from "@/lib/format";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = { title: "Super Admin — FurnishFix" };

export default async function SuperAdminPage() {
  const { session } = await requirePlatformAdmin();
  const [stats, demoRequests] = await Promise.all([getPlatformStats(), getDemoRequests()]);
  const recentPending = demoRequests.filter((r) => r.status === "PENDING").slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Welcome back, {session.user.name.split(" ")[0]}</h1>
        <p className="text-body text-ink-muted">Here&apos;s an overview of the FurnishFix platform.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-5">
          <p className="text-small text-ink-muted">Total Companies</p>
          <p className="mt-1 text-h1 font-bold text-ink">{stats.totalCompanies}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Trial Companies</p>
          <p className="mt-1 text-h1 font-bold text-ink">{stats.trialSubscriptions}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Paid Companies</p>
          <p className="mt-1 text-h1 font-bold text-ink">{stats.activeSubscriptions}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Inactive / Suspended</p>
          <p className="mt-1 text-h1 font-bold text-ink">{stats.inactiveCompanies}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Pending Demo Requests</p>
          <p className="mt-1 text-h1 font-bold text-ink">{stats.pendingDemoRequests}</p>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-h3 font-semibold text-ink">Recent Demo Requests</h2>
          <Link href="/super-admin/demo-requests" className="text-small font-medium text-primary hover:underline">
            View all
          </Link>
        </div>
        {recentPending.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="size-6" />}
            title="No pending demo requests"
            description="New demo requests will show up here for review."
          />
        ) : (
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            {recentPending.map((request) => (
              <Link
                key={request.id}
                href="/super-admin/demo-requests"
                className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 last:border-0 hover:bg-background"
              >
                <div className="min-w-0">
                  <p className="truncate text-body font-medium text-ink">{request.companyName}</p>
                  <p className="truncate text-small text-ink-muted">{request.contactName} · {request.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-small text-ink-muted">{formatDate(request.createdAt)}</span>
                  <DemoRequestStatusBadge status={request.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
