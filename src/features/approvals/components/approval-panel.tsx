"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Check, X, ClipboardCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ApprovalStatusBadge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/format";
import { requestApprovalAction, decideApprovalAction } from "@/features/approvals/actions/manage-approval";
import { toast } from "@/stores/toast-store";
import type { ApprovalStatus } from "@/generated/prisma/enums";

interface ApprovalRow {
  id: string;
  title: string;
  description: string | null;
  status: ApprovalStatus;
  createdAt: Date;
  decidedAt: Date | null;
  requestedBy: { name: string };
  decidedBy: { name: string } | null;
}

export function ApprovalPanel({
  projectId,
  quotationId,
  defaultTitle,
  approvals,
  canRequest,
  canDecide,
}: {
  projectId: string;
  quotationId: string;
  defaultTitle: string;
  approvals: ApprovalRow[];
  canRequest: boolean;
  canDecide: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(defaultTitle);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function refresh() {
    router.refresh();
  }

  async function handleRequest(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await requestApprovalAction(projectId, { title, description: description || undefined, quotationId }, quotationId);
      toast.success("Approval requested");
      setOpen(false);
      setDescription("");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDecide(approvalId: string, status: "APPROVED" | "REJECTED") {
    startTransition(async () => {
      try {
        await decideApprovalAction(projectId, approvalId, { status }, quotationId);
        toast.success(status === "APPROVED" ? "Marked approved" : "Marked rejected");
        refresh();
      } catch {
        toast.error("Couldn't record decision");
      }
    });
  }

  const hasPending = approvals.some((a) => a.status === "PENDING");

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <p className="text-small font-medium text-ink-secondary">Approvals</p>
        {canRequest && !hasPending && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                <ClipboardCheck />
                Request Approval
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request approval</DialogTitle>
                <DialogDescription>
                  Record a formal approval request for this quotation, once the client has signed off outside the
                  app.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleRequest} className="flex flex-col gap-4">
                {error && (
                  <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
                )}
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="approval-title">Title</Label>
                  <Input id="approval-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="approval-description">Description</Label>
                  <Textarea
                    id="approval-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Any context about what's being approved"
                  />
                </div>
                <Button type="submit" loading={submitting} className="mt-1">
                  Submit Request
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {approvals.length === 0 ? (
        <p className="text-small text-ink-muted">No approval requests yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {approvals.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-small font-medium text-ink">{a.title}</p>
                  <ApprovalStatusBadge status={a.status} />
                </div>
                {a.description && <p className="mt-0.5 text-small text-ink-muted">{a.description}</p>}
                <p className="mt-1 text-caption text-ink-muted">
                  Requested by {a.requestedBy.name} · {formatRelativeTime(a.createdAt)}
                  {a.decidedBy && a.decidedAt && (
                    <> · Decided by {a.decidedBy.name} · {formatRelativeTime(a.decidedAt)}</>
                  )}
                </p>
              </div>
              {canDecide && a.status === "PENDING" && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => handleDecide(a.id, "APPROVED")}
                    disabled={isPending}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-success-soft hover:text-success"
                    title="Mark approved"
                  >
                    <Check className="size-3.5" />
                  </button>
                  <button
                    onClick={() => handleDecide(a.id, "REJECTED")}
                    disabled={isPending}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                    title="Mark rejected"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
