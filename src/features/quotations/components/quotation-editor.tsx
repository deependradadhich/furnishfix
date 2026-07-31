"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Printer, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { QuotationStatusBadge } from "@/components/ui/badge";
import { LineItemDialog, type LineItemFormValues } from "@/features/quotations/components/line-item-dialog";
import { ApprovalPanel } from "@/features/approvals/components/approval-panel";
import {
  updateQuotationAction,
  deleteQuotationAction,
  addLineItemAction,
  updateLineItemAction,
  deleteLineItemAction,
} from "@/features/quotations/actions/manage-quotation";
import { formatCurrency, formatDate } from "@/lib/format";
import { toast } from "@/stores/toast-store";
import type { QuotationStatus, ApprovalStatus } from "@/generated/prisma/enums";

interface LineItem {
  id: string;
  description: string;
  category: string | null;
  quantity: number;
  unitPrice: number;
}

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

export interface QuotationEditorData {
  id: string;
  title: string;
  status: QuotationStatus;
  notes: string | null;
  validUntil: Date | null;
  total: number;
  lineItems: LineItem[];
  createdBy: { name: string };
  project: { id: string; name: string; clientName: string; clientEmail: string | null; location: string | null };
}

export function QuotationEditor({
  projectId,
  quotation,
  canUpdate,
  canSend,
  canDelete,
  approvals,
  canRequestApproval,
  canDecideApproval,
}: {
  projectId: string;
  quotation: QuotationEditorData;
  canUpdate: boolean;
  canSend: boolean;
  canDelete: boolean;
  approvals: ApprovalRow[];
  canRequestApproval: boolean;
  canDecideApproval: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [notes, setNotes] = useState(quotation.notes ?? "");

  function refresh() {
    router.refresh();
  }

  function handleStatusChange(status: QuotationStatus) {
    startTransition(async () => {
      try {
        await updateQuotationAction(projectId, quotation.id, { status });
        toast.success(`Quotation marked ${status.toLowerCase()}`);
        refresh();
      } catch {
        toast.error("Couldn't update status");
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteQuotationAction(projectId, quotation.id);
      } catch (err) {
        if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
          toast.error("Couldn't delete quotation");
        }
      }
    });
  }

  async function handleSaveNotes() {
    try {
      await updateQuotationAction(projectId, quotation.id, { notes: notes || null });
      toast.success("Notes saved");
    } catch {
      toast.error("Couldn't save notes");
    }
  }

  async function handleAddLineItem(values: LineItemFormValues) {
    await addLineItemAction(projectId, quotation.id, values);
    refresh();
  }

  async function handleUpdateLineItem(lineItemId: string, values: LineItemFormValues) {
    await updateLineItemAction(projectId, quotation.id, lineItemId, values);
    refresh();
  }

  async function handleDeleteLineItem(lineItemId: string) {
    try {
      await deleteLineItemAction(projectId, quotation.id, lineItemId);
      toast.success("Line item removed");
      refresh();
    } catch {
      toast.error("Couldn't remove line item");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-h2 font-bold text-ink">{quotation.title}</h1>
            <QuotationStatusBadge status={quotation.status} />
          </div>
          <p className="text-small text-ink-muted">
            Created by {quotation.createdBy.name}
            {quotation.validUntil && ` · Valid until ${formatDate(quotation.validUntil)}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" asChild>
            <Link href={`/quotations/${quotation.id}/print`} target="_blank">
              <Printer />
              Export PDF
            </Link>
          </Button>
          {canSend && quotation.status === "DRAFT" && (
            <Button onClick={() => handleStatusChange("SENT")} disabled={isPending}>
              <Send />
              Send to Client
            </Button>
          )}
          {canUpdate && quotation.status === "SENT" && (
            <>
              <Button variant="secondary" onClick={() => handleStatusChange("APPROVED")} disabled={isPending}>
                Mark Approved
              </Button>
              <Button variant="secondary" onClick={() => handleStatusChange("REJECTED")} disabled={isPending}>
                Mark Rejected
              </Button>
            </>
          )}
          {canDelete && (
            <Button variant="danger" onClick={handleDelete} disabled={isPending}>
              <Trash2 />
            </Button>
          )}
        </div>
      </div>

      <Card className="flex flex-wrap gap-6 p-5">
        <div>
          <p className="text-caption uppercase tracking-wide text-ink-muted">Client</p>
          <p className="text-body text-ink">{quotation.project.clientName}</p>
        </div>
        {quotation.project.clientEmail && (
          <div>
            <p className="text-caption uppercase tracking-wide text-ink-muted">Email</p>
            <p className="text-body text-ink">{quotation.project.clientEmail}</p>
          </div>
        )}
        {quotation.project.location && (
          <div>
            <p className="text-caption uppercase tracking-wide text-ink-muted">Location</p>
            <p className="text-body text-ink">{quotation.project.location}</p>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-small text-ink-muted">
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Qty</th>
              <th className="px-5 py-3 font-medium">Unit Price</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              {canUpdate && <th className="w-20 px-5 py-3" />}
            </tr>
          </thead>
          <tbody>
            {quotation.lineItems.map((item) => (
              <tr key={item.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3 text-body text-ink">{item.description}</td>
                <td className="px-5 py-3 text-small text-ink-muted">{item.category ?? "—"}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{item.quantity}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{formatCurrency(item.unitPrice)}</td>
                <td className="px-5 py-3 text-small font-medium text-ink">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </td>
                {canUpdate && (
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <LineItemDialog
                        title="Edit line item"
                        initialValues={{
                          description: item.description,
                          category: item.category ?? "",
                          quantity: item.quantity.toString(),
                          unitPrice: item.unitPrice.toString(),
                        }}
                        trigger={
                          <button className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink">
                            <Pencil className="size-3.5" />
                          </button>
                        }
                        onSubmit={(values) => handleUpdateLineItem(item.id, values)}
                      />
                      <button
                        onClick={() => handleDeleteLineItem(item.id)}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {quotation.lineItems.length === 0 && (
              <tr>
                <td colSpan={canUpdate ? 6 : 5} className="px-5 py-8 text-center text-small text-ink-muted">
                  No line items yet.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td colSpan={canUpdate ? 3 : 3} />
              <td className="px-5 py-3 text-small font-semibold text-ink">Total</td>
              <td className="px-5 py-3 text-h4 font-bold text-ink">{formatCurrency(quotation.total)}</td>
              {canUpdate && <td />}
            </tr>
          </tfoot>
        </table>
        {canUpdate && (
          <div className="border-t border-border p-4">
            <LineItemDialog
              title="Add line item"
              trigger={
                <Button variant="secondary" size="sm">
                  <Plus />
                  Add Line Item
                </Button>
              }
              onSubmit={handleAddLineItem}
            />
          </div>
        )}
      </Card>

      <ApprovalPanel
        projectId={projectId}
        quotationId={quotation.id}
        defaultTitle={`${quotation.title} Approval`}
        approvals={approvals}
        canRequest={canRequestApproval}
        canDecide={canDecideApproval}
      />

      <Card className="flex flex-col gap-3 p-5">
        <p className="text-small font-medium text-ink-secondary">Notes</p>
        {canUpdate ? (
          <div className="flex flex-col gap-2">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment terms, delivery timeline, or other notes for the client"
            />
            <Button variant="secondary" size="sm" onClick={handleSaveNotes} className="self-start">
              Save Notes
            </Button>
          </div>
        ) : (
          <p className="text-small text-ink-muted">{quotation.notes || "No notes."}</p>
        )}
      </Card>
    </div>
  );
}
