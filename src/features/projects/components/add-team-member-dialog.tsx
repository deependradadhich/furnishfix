"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { addProjectMemberAction } from "@/features/projects/actions/manage-team";
import { toast } from "@/stores/toast-store";

export function AddTeamMemberDialog({
  projectId,
  candidates,
  projectRoles,
}: {
  projectId: string;
  candidates: { id: string; name: string; email: string }[];
  projectRoles: { id: string; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState(candidates[0]?.id ?? "");
  const [projectRoleId, setProjectRoleId] = useState(projectRoles[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await addProjectMemberAction(projectId, { userId, projectRoleId });
      toast.success("Added to project team");
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't add team member");
    } finally {
      setLoading(false);
    }
  }

  if (candidates.length === 0) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus />
          Add to team
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a team member</DialogTitle>
          <DialogDescription>
            Give a workspace member a role on this specific project.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
          )}
          <div className="flex flex-col gap-1.5">
            <Label>Member</Label>
            <Select value={userId} onValueChange={setUserId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {candidates.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} · {c.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Project Role</Label>
            <Select value={projectRoleId} onValueChange={setProjectRoleId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {projectRoles.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Add Member
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
