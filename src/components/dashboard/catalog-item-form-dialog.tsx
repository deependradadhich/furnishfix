"use client";

import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import type { CatalogItemFormValues } from "@/components/dashboard/catalog-grid";

/** Raw, string-typed form state — distinct from the parsed CatalogItemFormValues submit payload. */
interface CatalogItemRawFormValues {
  name: string;
  category: string;
  unitCost: string;
  unit: string;
  vendorName: string;
  notes: string;
}

const EMPTY_VALUES: CatalogItemRawFormValues = {
  name: "",
  category: "",
  unitCost: "",
  unit: "",
  vendorName: "",
  notes: "",
};

export function CatalogItemFormDialog({
  open,
  onOpenChange,
  title,
  description,
  initialValues,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  initialValues?: Partial<CatalogItemRawFormValues>;
  onSubmit: (values: CatalogItemFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState<CatalogItemRawFormValues>({ ...EMPTY_VALUES, ...initialValues });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof CatalogItemRawFormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSubmit({
        name: values.name,
        category: values.category || undefined,
        unitCost: values.unitCost ? Number(values.unitCost) : undefined,
        unit: values.unit || undefined,
        vendorName: values.vendorName || undefined,
        notes: values.notes || undefined,
      });
      onOpenChange(false);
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
        onOpenChange(next);
        if (!next) setValues({ ...EMPTY_VALUES, ...initialValues });
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="catalog-name">Name</Label>
            <Input
              id="catalog-name"
              required
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Italian Carrara Marble"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="catalog-category">Category</Label>
              <Input
                id="catalog-category"
                value={values.category}
                onChange={(e) => update("category", e.target.value)}
                placeholder="e.g. Flooring"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="catalog-vendor">Vendor</Label>
              <Input
                id="catalog-vendor"
                value={values.vendorName}
                onChange={(e) => update("vendorName", e.target.value)}
                placeholder="e.g. Raj Marble Works"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="catalog-cost">Unit Cost (₹)</Label>
              <Input
                id="catalog-cost"
                type="number"
                min="0"
                value={values.unitCost}
                onChange={(e) => update("unitCost", e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="catalog-unit">Unit</Label>
              <Input
                id="catalog-unit"
                value={values.unit}
                onChange={(e) => update("unit", e.target.value)}
                placeholder="e.g. sq ft, piece"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="catalog-notes">Notes</Label>
            <Textarea
              id="catalog-notes"
              value={values.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Optional notes"
            />
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Save
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
