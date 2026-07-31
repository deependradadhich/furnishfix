"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Printer, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BoqStatusBadge } from "@/components/ui/badge";
import { BoqLineItemDialog, type BoqLineItemFormValues } from "@/features/boq/components/boq-line-item-dialog";
import {
  updateBoqAction,
  deleteBoqAction,
  addBoqLineItemAction,
  updateBoqLineItemAction,
  deleteBoqLineItemAction,
} from "@/features/boq/actions/manage-boq";
import { formatCurrency } from "@/lib/format";
import { toast } from "@/stores/toast-store";
import type { BoqStatus } from "@/generated/prisma/enums";

interface LineItem {
  id: string;
  description: string;
  category: string | null;
  quantity: number;
  unit: string | null;
  unitCost: number;
}

export interface BoqEditorData {
  id: string;
  title: string;
  status: BoqStatus;
  notes: string | null;
  total: number;
  lineItems: LineItem[];
  createdBy: { name: string };
  project: { id: string; name: string };
}

export function BoqEditor({
  projectId,
  boq,
  canEdit,
}: {
  projectId: string;
  boq: BoqEditorData;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [notes, setNotes] = useState(boq.notes ?? "");

  function refresh() {
    router.refresh();
  }

  function handleFinalize() {
    startTransition(async () => {
      try {
        await updateBoqAction(projectId, boq.id, { status: "FINALIZED" });
        toast.success("BOQ finalized");
        refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Couldn't finalize BOQ");
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteBoqAction(projectId, boq.id);
      } catch (err) {
        if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
          toast.error("Couldn't delete BOQ");
        }
      }
    });
  }

  async function handleSaveNotes() {
    try {
      await updateBoqAction(projectId, boq.id, { notes: notes || null });
      toast.success("Notes saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't save notes");
    }
  }

  async function handleAddLineItem(values: BoqLineItemFormValues) {
    await addBoqLineItemAction(projectId, boq.id, values);
    refresh();
  }

  async function handleUpdateLineItem(lineItemId: string, values: BoqLineItemFormValues) {
    await updateBoqLineItemAction(projectId, boq.id, lineItemId, values);
    refresh();
  }

  async function handleDeleteLineItem(lineItemId: string) {
    try {
      await deleteBoqLineItemAction(projectId, boq.id, lineItemId);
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
            <h1 className="text-h2 font-bold text-ink">{boq.title}</h1>
            <BoqStatusBadge status={boq.status} />
          </div>
          <p className="text-small text-ink-muted">Created by {boq.createdBy.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" asChild>
            <Link href={`/boq/${boq.id}/print`} target="_blank">
              <Printer />
              Export PDF
            </Link>
          </Button>
          {canEdit && boq.status === "DRAFT" && (
            <Button onClick={handleFinalize} disabled={isPending}>
              <CheckCircle2 />
              Finalize
            </Button>
          )}
          {canEdit && (
            <Button variant="danger" onClick={handleDelete} disabled={isPending}>
              <Trash2 />
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-small text-ink-muted">
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="px-5 py-3 font-medium">Category</th>
              <th className="px-5 py-3 font-medium">Qty</th>
              <th className="px-5 py-3 font-medium">Unit</th>
              <th className="px-5 py-3 font-medium">Unit Cost</th>
              <th className="px-5 py-3 font-medium">Amount</th>
              {canEdit && <th className="w-20 px-5 py-3" />}
            </tr>
          </thead>
          <tbody>
            {boq.lineItems.map((item) => (
              <tr key={item.id} className="border-b border-border last:border-0">
                <td className="px-5 py-3 text-body text-ink">{item.description}</td>
                <td className="px-5 py-3 text-small text-ink-muted">{item.category ?? "—"}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{item.quantity}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{item.unit ?? "—"}</td>
                <td className="px-5 py-3 text-small text-ink-secondary">{formatCurrency(item.unitCost)}</td>
                <td className="px-5 py-3 text-small font-medium text-ink">
                  {formatCurrency(item.quantity * item.unitCost)}
                </td>
                {canEdit && (
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <BoqLineItemDialog
                        title="Edit line item"
                        initialValues={{
                          description: item.description,
                          category: item.category ?? "",
                          quantity: item.quantity.toString(),
                          unit: item.unit ?? "",
                          unitCost: item.unitCost.toString(),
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
            {boq.lineItems.length === 0 && (
              <tr>
                <td colSpan={canEdit ? 7 : 6} className="px-5 py-8 text-center text-small text-ink-muted">
                  No line items yet.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td colSpan={4} />
              <td className="px-5 py-3 text-small font-semibold text-ink">Total</td>
              <td className="px-5 py-3 text-h4 font-bold text-ink">{formatCurrency(boq.total)}</td>
              {canEdit && <td />}
            </tr>
          </tfoot>
        </table>
        {canEdit && (
          <div className="border-t border-border p-4">
            <BoqLineItemDialog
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

      <Card className="flex flex-col gap-3 p-5">
        <p className="text-small font-medium text-ink-secondary">Notes</p>
        {canEdit ? (
          <div className="flex flex-col gap-2">
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Procurement notes, delivery timeline, or vendor instructions"
            />
            <Button variant="secondary" size="sm" onClick={handleSaveNotes} className="self-start">
              Save Notes
            </Button>
          </div>
        ) : (
          <p className="text-small text-ink-muted">{boq.notes || "No notes."}</p>
        )}
      </Card>
    </div>
  );
}
