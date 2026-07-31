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
import { createProjectAction } from "@/features/projects/actions/create-project";

const initialValues = {
  name: "",
  clientName: "",
  clientEmail: "",
  location: "",
  budget: "",
};

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof initialValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createProjectAction({
        name: values.name,
        clientName: values.clientName,
        clientEmail: values.clientEmail || undefined,
        location: values.location || undefined,
        budget: values.budget ? Number(values.budget) : undefined,
      });
    } catch (err) {
      // redirect() throws internally on success — only real errors land here.
      if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
        setError(err.message || "Couldn't create project");
        setLoading(false);
      }
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setValues(initialValues);
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus />
          New Project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a project</DialogTitle>
          <DialogDescription>Add rooms and invite your team once it&apos;s set up.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Project Name</Label>
            <Input
              id="name"
              required
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Sharma Residence — BKC"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="clientName">Client Name</Label>
              <Input
                id="clientName"
                required
                value={values.clientName}
                onChange={(e) => update("clientName", e.target.value)}
                placeholder="Rahul & Priya Sharma"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="clientEmail">Client Email</Label>
              <Input
                id="clientEmail"
                type="email"
                value={values.clientEmail}
                onChange={(e) => update("clientEmail", e.target.value)}
                placeholder="client@example.com"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={values.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Mumbai, Bandra Kurla Complex"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="budget">Budget (₹)</Label>
            <Input
              id="budget"
              type="number"
              min="0"
              value={values.budget}
              onChange={(e) => update("budget", e.target.value)}
              placeholder="0.00"
            />
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Create Project
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
