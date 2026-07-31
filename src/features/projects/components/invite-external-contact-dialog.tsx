"use client";

import { useState, type FormEvent } from "react";
import { UserPlus, Copy, Check } from "lucide-react";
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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { inviteProjectMemberAction } from "@/features/projects/actions/manage-team";
import { toast } from "@/stores/toast-store";

export interface ExternalProjectRole {
  id: string;
  key: string;
  name: string;
}

export function InviteExternalContactDialog({
  projectId,
  projectRoles,
}: {
  projectId: string;
  projectRoles: ExternalProjectRole[];
}) {
  const externalRoles = projectRoles.filter((r) => r.key === "CUSTOMER" || r.key === "VENDOR");
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [projectRoleId, setProjectRoleId] = useState(externalRoles[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setEmail("");
    setProjectRoleId(externalRoles[0]?.id ?? "");
    setInviteUrl(null);
    setError(null);
    setCopied(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await inviteProjectMemberAction(projectId, { email, projectRoleId });
      setInviteUrl(result.inviteUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't create invitation");
    } finally {
      setLoading(false);
    }
  }

  if (externalRoles.length === 0) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <UserPlus />
          Invite client or vendor
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite an external contact</DialogTitle>
          <DialogDescription>
            They&apos;ll get access to this project only — nothing else in the workspace.
          </DialogDescription>
        </DialogHeader>

        {inviteUrl ? (
          <div className="flex flex-col gap-3">
            <p className="text-small text-ink-secondary">
              Share this link with <span className="font-medium">{email}</span>:
            </p>
            <div className="flex items-center gap-2 rounded-input border border-border bg-background px-3 py-2">
              <span className="flex-1 truncate text-small text-ink">{inviteUrl}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(inviteUrl);
                  setCopied(true);
                  toast.success("Invite link copied");
                }}
                className="text-ink-muted hover:text-ink"
              >
                {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
              </button>
            </div>
            <Button variant="secondary" onClick={() => setOpen(false)} className="mt-2">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">{error}</p>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="external-invite-email">Email</Label>
              <Input
                id="external-invite-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Role</Label>
              <Select value={projectRoleId} onValueChange={setProjectRoleId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {externalRoles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" loading={loading} className="mt-1">
              Create invite
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
