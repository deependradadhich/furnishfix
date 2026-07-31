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
import type { VendorInput } from "@/features/vendors/validations/vendor";

interface FormValues {
  name: string;
  contactName: string;
  email: string;
  phone: string;
  category: string;
  notes: string;
}

const EMPTY_VALUES: FormValues = {
  name: "",
  contactName: "",
  email: "",
  phone: "",
  category: "",
  notes: "",
};

export function VendorFormDialog({
  open,
  onOpenChange,
  title,
  initialValues,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  initialValues?: Partial<FormValues>;
  onSubmit: (values: VendorInput) => Promise<void>;
}) {
  const [values, setValues] = useState<FormValues>({ ...EMPTY_VALUES, ...initialValues });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSubmit({
        name: values.name,
        contactName: values.contactName || undefined,
        email: values.email || undefined,
        phone: values.phone || undefined,
        category: values.category || undefined,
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
          <DialogDescription>Keep your vendor directory up to date for purchase orders.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vendor-name">Vendor Name</Label>
            <Input
              id="vendor-name"
              required
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Raj Marble Works"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vendor-contact">Contact Person</Label>
              <Input
                id="vendor-contact"
                value={values.contactName}
                onChange={(e) => update("contactName", e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vendor-category">Category</Label>
              <Input
                id="vendor-category"
                value={values.category}
                onChange={(e) => update("category", e.target.value)}
                placeholder="e.g. Flooring, Furniture"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vendor-email">Email</Label>
              <Input
                id="vendor-email"
                type="email"
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="vendor-phone">Phone</Label>
              <Input
                id="vendor-phone"
                value={values.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="vendor-notes">Notes</Label>
            <Textarea
              id="vendor-notes"
              value={values.notes}
              onChange={(e) => update("notes", e.target.value)}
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
