"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateOrganizationAction } from "@/features/organizations/actions/update-organization";
import { toast } from "@/stores/toast-store";

export function OrganizationNameForm({
  initialName,
  disabled = false,
}: {
  initialName: string;
  disabled?: boolean;
}) {
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await updateOrganizationAction({ name });
      toast.success("Workspace updated");
    } catch {
      toast.error("Couldn't update workspace name");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <div className="flex flex-1 flex-col gap-1.5">
        <Label htmlFor="org-name">Workspace name</Label>
        <Input
          id="org-name"
          value={name}
          disabled={disabled}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        loading={loading}
        disabled={disabled || name === initialName || !name.trim()}
      >
        Save
      </Button>
    </form>
  );
}
