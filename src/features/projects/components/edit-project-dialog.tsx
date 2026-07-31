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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { updateProjectAction } from "@/features/projects/actions/update-project";
import { toast } from "@/stores/toast-store";
import type { ProjectStage } from "@/generated/prisma/enums";

const STAGE_OPTIONS: { value: ProjectStage; label: string }[] = [
  { value: "DESIGN", label: "Design Phase" },
  { value: "PROCUREMENT", label: "Procurement" },
  { value: "EXECUTION", label: "Execution" },
  { value: "FINISHING", label: "Finishing" },
  { value: "HANDOVER", label: "Handover" },
];

export function EditProjectDialog({
  trigger,
  project,
}: {
  trigger: ReactNode;
  project: {
    id: string;
    name: string;
    clientName: string;
    clientEmail: string | null;
    location: string | null;
    budget: number | null;
    stage: ProjectStage;
  };
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({
    name: project.name,
    clientName: project.clientName,
    clientEmail: project.clientEmail ?? "",
    location: project.location ?? "",
    budget: project.budget?.toString() ?? "",
    stage: project.stage,
  });
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProjectAction(project.id, {
        name: values.name,
        clientName: values.clientName,
        clientEmail: values.clientEmail || undefined,
        location: values.location || undefined,
        budget: values.budget ? Number(values.budget) : undefined,
        stage: values.stage,
      });
      toast.success("Project updated");
      setOpen(false);
    } catch {
      toast.error("Couldn't update project");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>
          <DialogDescription>Update project details and stage.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-name">Project Name</Label>
            <Input id="edit-name" value={values.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-clientName">Client Name</Label>
              <Input
                id="edit-clientName"
                value={values.clientName}
                onChange={(e) => update("clientName", e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-clientEmail">Client Email</Label>
              <Input
                id="edit-clientEmail"
                type="email"
                value={values.clientEmail}
                onChange={(e) => update("clientEmail", e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-location">Location</Label>
            <Input
              id="edit-location"
              value={values.location}
              onChange={(e) => update("location", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-budget">Budget (₹)</Label>
              <Input
                id="edit-budget"
                type="number"
                min="0"
                value={values.budget}
                onChange={(e) => update("budget", e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Project Stage</Label>
              <Select value={values.stage} onValueChange={(v) => update("stage", v as ProjectStage)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Save Changes
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
