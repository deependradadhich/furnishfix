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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function CatalogPickerDialog({
  trigger,
  label,
  options,
  onAdd,
}: {
  trigger: React.ReactNode;
  label: string;
  options: { id: string; name: string }[];
  onAdd: (itemId: string, note?: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [itemId, setItemId] = useState(options[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!itemId) return;
    setLoading(true);
    try {
      await onAdd(itemId, note || undefined);
      setOpen(false);
      setNote("");
    } finally {
      setLoading(false);
    }
  }

  if (options.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add {label}</DialogTitle>
          <DialogDescription>Pick an item from your organization&apos;s catalog.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>{label}</Label>
            <Select value={itemId} onValueChange={setItemId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map((opt) => (
                  <SelectItem key={opt.id} value={opt.id}>
                    {opt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="catalog-pick-note">Note (optional)</Label>
            <Input
              id="catalog-pick-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. For the accent wall"
            />
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Add
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
