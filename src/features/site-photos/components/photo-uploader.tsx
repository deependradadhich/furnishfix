"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { UploadDropzone } from "@/features/files/components/upload-dropzone";

export function PhotoUploader({
  projectId,
  rooms,
}: {
  projectId: string;
  rooms: { id: string; name: string }[];
}) {
  const [roomId, setRoomId] = useState<string>("");

  return (
    <div className="flex flex-col gap-3">
      {rooms.length > 0 && (
        <div className="flex flex-col gap-1.5 sm:w-64">
          <Label>Room (optional)</Label>
          <Select value={roomId} onValueChange={setRoomId}>
            <SelectTrigger>
              <SelectValue placeholder="No specific room" />
            </SelectTrigger>
            <SelectContent>
              {rooms.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <UploadDropzone projectId={projectId} roomId={roomId || undefined} kind="photo" />
    </div>
  );
}
