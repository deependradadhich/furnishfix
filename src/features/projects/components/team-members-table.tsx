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
import {
  updateProjectMemberRoleAction,
  removeProjectMemberAction,
} from "@/features/projects/actions/manage-team";
import { toast } from "@/stores/toast-store";

interface TeamMember {
  id: string;
  projectRole: { id: string; name: string };
  user: { id: string; name: string; email: string; image: string | null };
}

interface AssignableProjectRole {
  id: string;
  name: string;
}

export function TeamMembersTable({
  projectId,
  members,
  canManage,
  assignableRoles,
}: {
  projectId: string;
  members: TeamMember[];
  canManage: boolean;
  assignableRoles: AssignableProjectRole[];
}) {
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function handleRoleChange(memberId: string, projectRoleId: string) {
    setPendingId(memberId);
    startTransition(async () => {
      try {
        await updateProjectMemberRoleAction(projectId, memberId, projectRoleId);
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
        await removeProjectMemberAction(projectId, memberId);
        toast.success("Removed from project");
      } catch {
        toast.error("Couldn't remove team member");
      } finally {
        setPendingId(null);
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Member</th>
            <th className="px-5 py-3 font-medium">Project Role</th>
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
                    <p className="truncate text-body font-medium text-ink">{member.user.name}</p>
                    <p className="truncate text-small text-ink-muted">{member.user.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-3">
                <Badge variant="primary">{member.projectRole.name}</Badge>
              </td>
              {canManage && (
                <td className="px-5 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      disabled={isPending && pendingId === member.id}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink disabled:opacity-40"
                    >
                      <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {assignableRoles
                        .filter((r) => r.id !== member.projectRole.id)
                        .map((r) => (
                          <DropdownMenuItem key={r.id} onSelect={() => handleRoleChange(member.id, r.id)}>
                            Make {r.name}
                          </DropdownMenuItem>
                        ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="danger" onSelect={() => handleRemove(member.id)}>
                        Remove from project
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
