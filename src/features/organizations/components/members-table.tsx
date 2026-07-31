"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  updateMemberRoleAction,
  removeMemberAction,
  revokeInvitationAction,
} from "@/features/organizations/actions/invite-member";
import { toast } from "@/stores/toast-store";

interface Member {
  id: string;
  companyRole: { id: string; name: string; bypassAllChecks: boolean };
  user: { id: string; name: string; email: string; image: string | null };
}

interface Invitation {
  id: string;
  email: string;
  companyRole: { id: string; name: string };
}

interface AssignableRole {
  id: string;
  name: string;
  bypassAllChecks: boolean;
}

export function MembersTable({
  members,
  invitations,
  currentUserId,
  canManage,
  assignableRoles,
}: {
  members: Member[];
  invitations: Invitation[];
  currentUserId: string;
  canManage: boolean;
  assignableRoles: AssignableRole[];
}) {
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function handleRoleChange(memberId: string, companyRoleId: string) {
    setPendingId(memberId);
    startTransition(async () => {
      try {
        await updateMemberRoleAction(memberId, companyRoleId);
        toast.success("Role updated");
      } catch {
        toast.error("Couldn't update role");
      } finally {
        setPendingId(null);
      }
    });
  }

  function handleRemove(memberId: string) {
    setPendingId(memberId);
    startTransition(async () => {
      try {
        await removeMemberAction(memberId);
        toast.success("Member removed");
      } catch {
        toast.error("Couldn't remove member");
      } finally {
        setPendingId(null);
      }
    });
  }

  function handleRevoke(invitationId: string) {
    startTransition(async () => {
      try {
        await revokeInvitationAction(invitationId);
        toast.success("Invitation revoked");
      } catch {
        toast.error("Couldn't revoke invitation");
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Member</th>
            <th className="px-5 py-3 font-medium">Role</th>
            {canManage && <th className="w-12 px-5 py-3" />}
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id} className="border-b border-border last:border-0">
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={member.user.name} image={member.user.image} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-body font-medium text-ink">
                      {member.user.name}
                      {member.user.id === currentUserId && (
                        <span className="ml-1.5 text-small text-ink-muted">(you)</span>
                      )}
                    </p>
                    <p className="truncate text-small text-ink-muted">{member.user.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3">
                <Badge variant={member.companyRole.bypassAllChecks ? "primary" : "neutral"}>
                  {member.companyRole.name}
                </Badge>
              </td>
              {canManage && (
                <td className="px-5 py-3 text-right">
                  {!member.companyRole.bypassAllChecks && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isPending && pendingId === member.id}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink disabled:opacity-40"
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {assignableRoles
                          .filter((r) => r.id !== member.companyRole.id)
                          .map((r) => (
                            <DropdownMenuItem key={r.id} onSelect={() => handleRoleChange(member.id, r.id)}>
                              Make {r.name}
                            </DropdownMenuItem>
                          ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="danger" onSelect={() => handleRemove(member.id)}>
                          Remove from workspace
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </td>
              )}
            </tr>
          ))}
          {invitations.map((invite) => (
            <tr key={invite.id} className="border-b border-border last:border-0 bg-background/40">
              <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-background text-small text-ink-muted">
                    ?
                  </div>
                  <div>
                    <p className="text-body font-medium text-ink">{invite.email}</p>
                    <p className="text-small text-ink-muted">Invitation pending</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3">
                <Badge variant="warning">{invite.companyRole.name}</Badge>
              </td>
              {canManage && (
                <td className="px-5 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleRevoke(invite.id)}>
                    Revoke
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
