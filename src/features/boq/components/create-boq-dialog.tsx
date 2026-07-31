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
import { createBoqAction } from "@/features/boq/actions/manage-boq";
import { toast } from "@/stores/toast-store";

export function CreateBoqDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await createBoqAction(projectId, { title });
    } catch (err) {
      if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
        toast.error("Couldn't create bill of quantities");
        setLoading(false);
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          New BOQ
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a bill of quantities</DialogTitle>
          <DialogDescription>Start with a title, then add line items for procurement.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="boq-title">Title</Label>
            <Input
              id="boq-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sharma Residence — Flooring & Fittings BOQ"
            />
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Create BOQ
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
