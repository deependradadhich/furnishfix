"use client";

import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Send, Trash2 } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerBody,
} from "@/components/ui/drawer";
import { Loader } from "@/components/common/loader";
import { Avatar } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { updateTaskAction, deleteTaskAction } from "@/features/tasks/actions/manage-task";
import { addCommentAction } from "@/features/tasks/actions/comment";
import { toast } from "@/stores/toast-store";
import { useHasProjectPermission } from "@/providers/project-permissions-provider";

const STATUS_OPTIONS = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
];

const PRIORITY_OPTIONS = [
  { value: "NONE", label: "No Priority" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

export function TaskDetailDrawer({
  taskId,
  onClose,
}: {
  taskId: string | null;
  onClose: () => void;
}) {
  const canDelete = useHasProjectPermission("task.delete");
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");
  const [posting, setPosting] = useState(false);

  const { data: task, isLoading } = useQuery({
    queryKey: ["task", taskId],
    queryFn: async () => {
      const res = await fetch(`/api/tasks/${taskId}`);
      if (!res.ok) throw new Error("Failed to load task");
      return res.json();
    },
    enabled: !!taskId,
  });

  async function handleComment(e: FormEvent) {
    e.preventDefault();
    if (!taskId || !comment.trim()) return;
    setPosting(true);
    try {
      await addCommentAction({ taskId, body: comment.trim() });
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    } catch {
      toast.error("Couldn't post comment");
    } finally {
      setPosting(false);
    }
  }

  async function handleDelete() {
    if (!task) return;
    try {
      await deleteTaskAction(task.id, { projectId: task.projectId, roomId: task.roomId });
      toast.success("Task deleted");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't delete task");
    }
  }

  async function handleFieldChange(input: Parameters<typeof updateTaskAction>[2]) {
    if (!task) return;
    try {
      await updateTaskAction(task.id, { projectId: task.projectId, roomId: task.roomId }, input);
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't update task");
    }
  }

  return (
    <Drawer open={!!taskId} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent>
        {isLoading || !task ? (
          <Loader label="Loading task…" />
        ) : (
          <>
            <DrawerHeader>
              <DrawerTitle>{task.title}</DrawerTitle>
              {task.room && <p className="text-small text-ink-muted">{task.room.name}</p>}
            </DrawerHeader>
            <DrawerBody className="flex flex-col gap-5">
              {task.description && (
                <p className="text-body text-ink-secondary">{task.description}</p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <span className="text-small text-ink-muted">Status</span>
                  <Select
                    value={task.status}
                    onValueChange={(v) => handleFieldChange({ status: v as never })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-small text-ink-muted">Priority</span>
                  <Select
                    value={task.priority}
                    onValueChange={(v) => handleFieldChange({ priority: v as never })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between text-small">
                <span className="text-ink-muted">Assignee</span>
                {task.assignee ? (
                  <span className="flex items-center gap-1.5 text-ink-secondary">
                    <Avatar name={task.assignee.name} image={task.assignee.image} size="xs" />
                    {task.assignee.name}
                  </span>
                ) : (
                  <span className="text-ink-muted">Unassigned</span>
                )}
              </div>

              {task.dueDate && (
                <div className="flex items-center justify-between text-small">
                  <span className="text-ink-muted">Due date</span>
                  <span className="flex items-center gap-1.5 text-ink-secondary">
                    <Calendar className="size-3.5" />
                    {formatDate(task.dueDate)}
                  </span>
                </div>
              )}

              <div className="border-t border-border pt-4">
                <h4 className="mb-3 text-h4 font-semibold text-ink">
                  Comments {task.comments?.length > 0 && `(${task.comments.length})`}
                </h4>
                <div className="flex flex-col gap-3">
                  {task.comments?.map((c: { id: string; body: string; createdAt: string; author: { name: string; image: string | null } }) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar name={c.author.name} image={c.author.image} size="sm" />
                      <div className="min-w-0 flex-1 rounded-card bg-background px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="text-small font-medium text-ink">{c.author.name}</span>
                          <span className="text-caption text-ink-muted">
                            {formatRelativeTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-small text-ink-secondary">{c.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleComment} className="mt-3 flex items-end gap-2">
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment… (@ to mention)"
                    className="min-h-10 flex-1"
                  />
                  <Button type="submit" size="icon" loading={posting} disabled={!comment.trim()}>
                    <Send className="size-4" />
                  </Button>
                </form>
              </div>

              {canDelete && (
                <Button variant="ghost" onClick={handleDelete} className="mt-2 justify-start text-danger hover:bg-danger-soft">
                  <Trash2 className="size-4" />
                  Delete task
                </Button>
              )}
            </DrawerBody>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
