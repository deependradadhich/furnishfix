import { NextResponse } from "next/server";
import { requireOrgMember } from "@/server/auth/session";
import { hasProjectAccess } from "@/server/authorization/permission-service";
import { getTaskById } from "@/server/task/service";

export async function GET(_req: Request, { params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  const { session, membership } = await requireOrgMember();

  const task = await getTaskById(membership.organizationId, taskId);
  if (!task) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const canAccess = await hasProjectAccess(session.user.id, membership.organizationId, task.projectId);
  if (!canAccess) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(task);
}
