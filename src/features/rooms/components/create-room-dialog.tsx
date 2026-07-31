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
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { createRoomAction } from "@/features/rooms/actions/create-room";
import { toast } from "@/stores/toast-store";
import { useRouter } from "next/navigation";
import { useHasProjectPermission } from "@/providers/project-permissions-provider";

export function CreateRoomDialog({
  projectId,
  members,
}: {
  projectId: string;
  members: { id: string; name: string }[];
}) {
  const canCreate = useHasProjectPermission("room.create");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [designerId, setDesignerId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await createRoomAction({ projectId, name, designerId: designerId || undefined });
      toast.success("Room added");
      setOpen(false);
      setName("");
      setDesignerId("");
      router.refresh();
    } catch {
      toast.error("Couldn't add room");
    } finally {
      setLoading(false);
    }
  }

  if (!canCreate) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus />
          Add Room
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a room</DialogTitle>
          <DialogDescription>Rooms let you organize tasks by area of the project.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="room-name">Room Name</Label>
            <Input
              id="room-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Master Bedroom"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Designer</Label>
            <Select value={designerId} onValueChange={setDesignerId}>
              <SelectTrigger>
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" loading={loading} className="mt-1">
            Add Room
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
