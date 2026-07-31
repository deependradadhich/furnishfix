"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { sendProjectMessageAction } from "@/features/chat/actions/manage-chat";
import { toast } from "@/stores/toast-store";

export function ChatComposer({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setPosting(true);
    try {
      await sendProjectMessageAction(projectId, { body: body.trim() });
      setBody("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't send message");
    } finally {
      setPosting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Message the project team…"
        className="min-h-10 flex-1"
      />
      <Button type="submit" size="icon" loading={posting} disabled={!body.trim()}>
        <Send className="size-4" />
      </Button>
    </form>
  );
}
