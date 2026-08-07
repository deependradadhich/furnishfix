import type { Metadata } from "next";
import { getDemoRequests } from "@/server/platform/service";
import { DemoRequestsTable } from "@/features/demo-requests/components/demo-requests-table";
import { EmptyState } from "@/components/common/empty-state";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = { title: "Demo Requests — FurnishFix Platform" };

export default async function DemoRequestsPage() {
  const requests = await getDemoRequests();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Demo Requests</h1>
        <p className="text-body text-ink-muted">Review inbound leads and convert them into companies.</p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="No demo requests yet"
          description="Requests submitted from the marketing site will show up here."
        />
      ) : (
        <DemoRequestsTable requests={requests} />
      )}
    </div>
  );
}
