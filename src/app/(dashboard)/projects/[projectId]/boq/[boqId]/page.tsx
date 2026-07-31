import { notFound } from "next/navigation";
import { requireProjectPermission } from "@/server/auth/session";
import { hasProjectPermission } from "@/server/authorization/permission-service";
import { getBoqById } from "@/server/boq/service";
import { BoqEditor } from "@/features/boq/components/boq-editor";

export default async function BoqDetailPage({
  params,
}: {
  params: Promise<{ projectId: string; boqId: string }>;
}) {
  const { projectId, boqId } = await params;
  const { session, membership } = await requireProjectPermission("boq.view", projectId);

  const boq = await getBoqById(membership.organizationId, boqId);
  if (!boq || boq.projectId !== projectId) notFound();

  const canEdit = await hasProjectPermission(session.user.id, membership.organizationId, projectId, "boq.edit");

  return <BoqEditor projectId={projectId} boq={boq} canEdit={canEdit} />;
}
