import { requirePortalPermission } from "@/server/auth/portal-session";
import { getUserProjectPermissions } from "@/server/authorization/permission-service";
import { getProjectMessages } from "@/server/comment/service";
import { Card } from "@/components/ui/card";
import { MessageList } from "@/features/chat/components/message-list";
import { ChatComposer } from "@/features/chat/components/chat-composer";

export default async function PortalChatPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { session, organizationId } = await requirePortalPermission("chat.view", projectId);

  const [messages, permissions] = await Promise.all([
    getProjectMessages(organizationId, projectId),
    getUserProjectPermissions(session.user.id, projectId),
  ]);

  return (
    <Card className="flex flex-col gap-4 p-5">
      <MessageList messages={messages} />
      {permissions.has("chat.send") && <ChatComposer projectId={projectId} />}
    </Card>
  );
}
