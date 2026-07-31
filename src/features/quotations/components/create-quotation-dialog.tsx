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
import { createQuotationAction } from "@/features/quotations/actions/manage-quotation";
import { toast } from "@/stores/toast-store";

export function CreateQuotationDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await createQuotationAction(projectId, { title });
    } catch (err) {
      if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
        toast.error("Couldn't create quotation");
        setLoading(false);
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          New Quotation
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a quotation</DialogTitle>
          <DialogDescription>Start with a title, then add line items.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quotation-title">Title</Label>
            <Input
              id="quotation-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sharma Residence — Final Quotation v1"
            />
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Create Quotation
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
