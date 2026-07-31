"use server";

import { revalidatePath } from "next/cache";
import { requireProjectPermissionAnyPath } from "@/server/auth/portal-session";
import { sendProjectMessage } from "@/server/comment/service";
import { sendMessageSchema, type SendMessageInput } from "@/features/chat/validations/message";

export async function sendProjectMessageAction(projectId: string, input: SendMessageInput) {
  const { session } = await requireProjectPermissionAnyPath("chat.send", projectId);
  const data = sendMessageSchema.parse(input);
  const message = await sendProjectMessage({ projectId, authorId: session.user.id, body: data.body });
  revalidatePath(`/projects/${projectId}/chat`);
  revalidatePath(`/portal/${projectId}/chat`);
  return message;
}
