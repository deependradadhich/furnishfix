import { Avatar } from "@/components/ui/avatar";
import { formatRelativeTime } from "@/lib/format";

interface MessageRow {
  id: string;
  body: string;
  createdAt: Date;
  author: { name: string; image: string | null };
}

export function MessageList({ messages }: { messages: MessageRow[] }) {
  if (messages.length === 0) {
    return <p className="text-small text-ink-muted">No messages yet. Start the conversation below.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {messages.map((m) => (
        <div key={m.id} className="flex gap-2.5">
          <Avatar name={m.author.name} image={m.author.image} size="sm" />
          <div className="min-w-0 flex-1 rounded-card bg-background px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="text-small font-medium text-ink">{m.author.name}</span>
              <span className="text-caption text-ink-muted">{formatRelativeTime(m.createdAt)}</span>
            </div>
            <p className="mt-0.5 whitespace-pre-wrap text-small text-ink-secondary">{m.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
