"use server";

import { requireAuth } from "@/server/auth/session";
import { acceptInvitation } from "@/server/organization/service";

export async function acceptInvitationAction(token: string) {
  const session = await requireAuth();
  return acceptInvitation(token, session.user.id);
}
