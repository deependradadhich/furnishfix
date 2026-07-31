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
import { inviteMemberAction } from "@/features/organizations/actions/invite-member";
import { toast } from "@/stores/toast-store";

export interface AssignableCompanyRole {
  id: string;
  name: string;
  bypassAllChecks: boolean;
}

export function InviteMemberDialog({ companyRoles }: { companyRoles: AssignableCompanyRole[] }) {
  const assignableRoles = companyRoles.filter((r) => !r.bypassAllChecks);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [companyRoleId, setCompanyRoleId] = useState(assignableRoles[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await inviteMemberAction({ email, companyRoleId });
      setInviteUrl(result.inviteUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send invitation");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setEmail("");
    setCompanyRoleId(assignableRoles[0]?.id ?? "");
    setInviteUrl(null);
    setError(null);
    setCopied(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus />
          Invite member
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a team member</DialogTitle>
          <DialogDescription>
            They&apos;ll be able to accept from the link once they sign in.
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
              <p className="rounded-input bg-danger-soft px-3 py-2 text-small text-danger">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@example.com"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Role</Label>
              <Select value={companyRoleId} onValueChange={setCompanyRoleId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {assignableRoles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" loading={loading} className="mt-1">
              Send invite
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
