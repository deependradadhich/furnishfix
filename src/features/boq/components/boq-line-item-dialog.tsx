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

export interface BoqLineItemFormValues {
  description: string;
  category?: string;
  quantity: number;
  unit?: string;
  unitCost: number;
}

export function BoqLineItemDialog({
  trigger,
  title,
  initialValues,
  onSubmit,
}: {
  trigger: React.ReactNode;
  title: string;
  initialValues?: { description: string; category: string; quantity: string; unit: string; unitCost: string };
  onSubmit: (values: BoqLineItemFormValues) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [category, setCategory] = useState(initialValues?.category ?? "");
  const [quantity, setQuantity] = useState(initialValues?.quantity ?? "1");
  const [unit, setUnit] = useState(initialValues?.unit ?? "");
  const [unitCost, setUnitCost] = useState(initialValues?.unitCost ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        description,
        category: category || undefined,
        quantity: Number(quantity),
        unit: unit || undefined,
        unitCost: Number(unitCost),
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
          <DialogDescription>Line items make up the BOQ total.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="boq-li-description">Description</Label>
            <Input
              id="boq-li-description"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Italian Carrara Marble flooring"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="boq-li-category">Category</Label>
            <Input
              id="boq-li-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Flooring"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="boq-li-quantity">Quantity</Label>
              <Input
                id="boq-li-quantity"
                type="number"
                min="0"
                step="0.01"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="boq-li-unit">Unit</Label>
              <Input
                id="boq-li-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="sq ft"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="boq-li-cost">Unit Cost (₹)</Label>
              <Input
                id="boq-li-cost"
                type="number"
                min="0"
                step="0.01"
                required
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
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
