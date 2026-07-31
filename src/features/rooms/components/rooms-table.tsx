"use client";

import Link from "next/link";
import { useTransition } from "react";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { StageBadge, TaskStatusBadge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteRoomAction } from "@/features/rooms/actions/manage-room";
import { toast } from "@/stores/toast-store";
import { useHasProjectPermission } from "@/providers/project-permissions-provider";
import type { ProjectStage } from "@/generated/prisma/enums";

interface RoomRow {
  id: string;
  name: string;
  stage: ProjectStage;
  progress: number;
  designer: { id: string; name: string; image: string | null } | null;
  _count: { tasks: number };
  tasks: { status: string }[];
}

function statusFor(room: RoomRow) {
  if (room.progress >= 100) return "COMPLETED" as const;
  if (room.progress > 0) return "IN_PROGRESS" as const;
  return "TODO" as const;
}

export function RoomsTable({ projectId, rooms }: { projectId: string; rooms: RoomRow[] }) {
  const canDelete = useHasProjectPermission("room.delete");
  const [isPending, startTransition] = useTransition();

  function handleDelete(roomId: string) {
    startTransition(async () => {
      try {
        await deleteRoomAction(roomId, projectId);
        toast.success("Room removed");
      } catch {
        toast.error("Couldn't remove room");
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-small text-ink-muted">
            <th className="px-5 py-3 font-medium">Room</th>
            <th className="px-5 py-3 font-medium">Designer</th>
            <th className="px-5 py-3 font-medium">Stage</th>
            <th className="px-5 py-3 font-medium">Progress</th>
            <th className="px-5 py-3 font-medium">Tasks</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="w-10 px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.id} className="border-b border-border last:border-0 hover:bg-background/60">
              <td className="px-5 py-3">
                <Link
                  href={`/projects/${projectId}/rooms/${room.id}`}
                  className="font-medium text-ink hover:text-primary"
                >
                  {room.name}
                </Link>
              </td>
              <td className="px-5 py-3">
                {room.designer ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={room.designer.name} image={room.designer.image} size="xs" />
                    <span className="text-small text-ink-secondary">{room.designer.name}</span>
                  </div>
                ) : (
                  <span className="text-small text-ink-muted">Unassigned</span>
                )}
              </td>
              <td className="px-5 py-3">
                <StageBadge stage={room.stage} />
              </td>
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <div className="w-24">
                    <ProgressBar value={room.progress} size="sm" />
                  </div>
                  <span className="text-small text-ink-muted">{room.progress}%</span>
                </div>
              </td>
              <td className="px-5 py-3 text-small text-ink-secondary">{room._count.tasks}</td>
              <td className="px-5 py-3">
                <TaskStatusBadge status={statusFor(room)} />
              </td>
              <td className="px-5 py-3 text-right">
                {canDelete && (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      disabled={isPending}
                      className="rounded-lg p-1.5 text-ink-muted hover:bg-background hover:text-ink"
                    >
                      <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem variant="danger" onSelect={() => handleDelete(room.id)}>
                        <Trash2 className="size-4" />
                        Delete room
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
