"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
import { createMoodboardAction } from "@/features/moodboards/actions/manage-moodboard";
import { toast } from "@/stores/toast-store";

export function CreateMoodboardDialog({ projectId, roomId }: { projectId: string; roomId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Mood Board");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await createMoodboardAction(projectId, { roomId, name });
      toast.success("Moodboard created");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Couldn't create moodboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          Add Moodboard
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a moodboard</DialogTitle>
          <DialogDescription>Collect reference images, colors, and materials for this room.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="moodboard-name">Name</Label>
            <Input id="moodboard-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Create Moodboard
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
