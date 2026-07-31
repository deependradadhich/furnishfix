import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getProjectMessages } from "@/server/comment/service";
import { Card } from "@/components/ui/card";
import { MessageList } from "@/features/chat/components/message-list";
import { ChatComposer } from "@/features/chat/components/chat-composer";

export default async function ProjectChatPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, membership } = await requireProjectPermission("chat.view", projectId);

  const [messages, canSend] = await Promise.all([
    getProjectMessages(membership.organizationId, projectId),
    hasProjectPermission(session.user.id, membership.organizationId, projectId, "chat.send"),
  ]);

  return (
    <Card className="flex flex-col gap-4 p-5">
      <MessageList messages={messages} />
      {canSend && <ChatComposer projectId={projectId} />}
    </Card>
  );
}
