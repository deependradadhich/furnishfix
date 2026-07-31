"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { createPurchaseOrderAction } from "@/features/purchase-orders/actions/manage-purchase-order";
import { toast } from "@/stores/toast-store";

export function CreatePurchaseOrderDialog({
  projectId,
  vendors,
}: {
  projectId: string;
  vendors: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [vendorId, setVendorId] = useState(vendors[0]?.id ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!vendorId) return;
    setLoading(true);
    try {
      await createPurchaseOrderAction(projectId, { vendorId, title });
    } catch (err) {
      if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
        toast.error("Couldn't create purchase order");
        setLoading(false);
      }
    }
  }

  if (vendors.length === 0) {
    return (
      <p className="text-small text-ink-muted">
        Add a vendor first to create a purchase order.
      </p>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          New Purchase Order
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a purchase order</DialogTitle>
          <DialogDescription>Pick a vendor, then add line items.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="po-title">Title</Label>
            <Input
              id="po-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Marble & Flooring Order #1"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Vendor</Label>
            <Select value={vendorId} onValueChange={setVendorId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {vendors.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Create Purchase Order
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
