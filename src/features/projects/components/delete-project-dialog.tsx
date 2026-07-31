"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { deleteProjectAction } from "@/features/projects/actions/manage-project";
import { toast } from "@/stores/toast-store";

export function DeleteProjectDialog({
  trigger,
  projectId,
  projectName,
}: {
  trigger: ReactNode;
  projectId: string;
  projectName: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await deleteProjectAction({ projectId, confirmName, projectName });
    } catch (err) {
      if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
        toast.error(err.message || "Couldn't delete project");
        setLoading(false);
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete project</DialogTitle>
          <DialogDescription>
            This permanently deletes <span className="font-medium text-ink">{projectName}</span>{" "}
            and all of its rooms, tasks, and files. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="confirm-name">
              Type <span className="font-medium text-ink">{projectName}</span> to confirm
            </Label>
            <Input
              id="confirm-name"
              value={confirmName}
              onChange={(e) => setConfirmName(e.target.value)}
              autoComplete="off"
            />
          </div>
          <Button
            type="submit"
            variant="danger"
            loading={loading}
            disabled={confirmName !== projectName}
          >
            Delete Project
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
