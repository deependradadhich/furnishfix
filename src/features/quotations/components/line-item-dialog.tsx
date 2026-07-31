"use client";

import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export interface LineItemFormValues {
  description: string;
  category?: string;
  quantity: number;
  unitPrice: number;
}

export function LineItemDialog({
  trigger,
  title,
  initialValues,
  onSubmit,
}: {
  trigger: React.ReactNode;
  title: string;
  initialValues?: { description: string; category: string; quantity: string; unitPrice: string };
  onSubmit: (values: LineItemFormValues) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [category, setCategory] = useState(initialValues?.category ?? "");
  const [quantity, setQuantity] = useState(initialValues?.quantity ?? "1");
  const [unitPrice, setUnitPrice] = useState(initialValues?.unitPrice ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        description,
        category: category || undefined,
        quantity: Number(quantity),
        unitPrice: Number(unitPrice),
      });
      setOpen(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Line items make up the quotation total.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="li-description">Description</Label>
            <Input
              id="li-description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Italian Carrara Marble flooring"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="li-category">Category</Label>
            <Input
              id="li-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Flooring"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="li-quantity">Quantity</Label>
              <Input
                id="li-quantity"
                type="number"
                min="0"
                step="0.01"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="li-price">Unit Price (₹)</Label>
              <Input
                id="li-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
