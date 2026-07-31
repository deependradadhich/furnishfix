"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { createPaymentAction } from "@/features/payments/actions/manage-payment";
import { toast } from "@/stores/toast-store";
import type { PaymentDirection } from "@/generated/prisma/enums";

export function PaymentFormDialog({
  projectId,
  quotations,
  purchaseOrders,
}: {
  projectId: string;
  quotations: { id: string; title: string }[];
  purchaseOrders: { id: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<PaymentDirection>("CLIENT");
  const [amount, setAmount] = useState("");
  const [quotationId, setQuotationId] = useState("");
  const [purchaseOrderId, setPurchaseOrderId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [method, setMethod] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setDirection("CLIENT");
    setAmount("");
    setQuotationId("");
    setPurchaseOrderId("");
    setDueDate("");
    setMethod("");
    setNotes("");
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createPaymentAction(projectId, {
        direction,
        amount: Number(amount),
        quotationId: direction === "CLIENT" && quotationId ? quotationId : undefined,
        purchaseOrderId: direction === "VENDOR" && purchaseOrderId ? purchaseOrderId : undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        method: method || undefined,
        notes: notes || undefined,
      });
      toast.success("Payment recorded");
      setOpen(false);
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          Record Payment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record a payment</DialogTitle>
          <DialogDescription>Track a client payment received or a vendor payment made.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>}

          <div className="flex flex-col gap-1.5">
            <Label>Direction</Label>
            <Select value={direction} onValueChange={(v) => setDirection(v as PaymentDirection)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CLIENT">Client Payment (received)</SelectItem>
                <SelectItem value="VENDOR">Vendor Payment (paid out)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {direction === "CLIENT" && quotations.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <Label>Quotation (optional)</Label>
              <Select value={quotationId} onValueChange={setQuotationId}>
                <SelectTrigger>
                  <SelectValue placeholder="No linked quotation" />
                </SelectTrigger>
                <SelectContent>
                  {quotations.map((q) => (
                    <SelectItem key={q.id} value={q.id}>
                      {q.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {direction === "VENDOR" && purchaseOrders.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <Label>Purchase Order (optional)</Label>
              <Select value={purchaseOrderId} onValueChange={setPurchaseOrderId}>
                <SelectTrigger>
                  <SelectValue placeholder="No linked purchase order" />
                </SelectTrigger>
                <SelectContent>
                  {purchaseOrders.map((po) => (
                    <SelectItem key={po.id} value={po.id}>
                      {po.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="payment-amount">Amount</Label>
              <Input
                id="payment-amount"
                type="number"
                min="0"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="payment-due-date">Due Date</Label>
              <Input
                id="payment-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="payment-method">Method</Label>
            <Input
              id="payment-method"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              placeholder="e.g. Bank Transfer, UPI, Cheque"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="payment-notes">Notes</Label>
            <Textarea id="payment-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <Button type="submit" loading={loading} className="mt-1">
            Record Payment
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
