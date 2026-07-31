import type { Metadata } from "next";
import { requireOrgMember } from "@/server/auth/session";
import { hasCompanyPermission } from "@/server/authorization/permission-service";
import { getMaterials } from "@/server/material/service";
import { CatalogGrid } from "@/components/dashboard/catalog-grid";
import {
  createMaterialAction,
  updateMaterialAction,
  deleteMaterialAction,
} from "@/features/materials/actions/manage-material";

export const metadata: Metadata = { title: "Materials — FurnishFix" };

export default async function MaterialsPage() {
  // Anyone in the org can browse the shared catalog; editing it is a
  // curated, company-level privilege (Design Head / Procurement Head / Owner).
  const { session, membership } = await requireOrgMember();
  const canEdit = await hasCompanyPermission(session.user.id, membership.organizationId, "material.edit");
  const materials = await getMaterials(membership.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Materials</h1>
        <p className="text-body text-ink-muted">
          Your shared materials catalog — pull these into any room&apos;s moodboard.
        </p>
      </div>
      <CatalogGrid
        items={materials}
        kind="material"
        canEdit={canEdit}
        itemLabel="Material"
        onCreate={async (values) => {
          "use server";
          await createMaterialAction(values);
        }}
        onUpdate={async (id, values) => {
          "use server";
          await updateMaterialAction(id, values);
        }}
        onDelete={async (id) => {
          "use server";
          await deleteMaterialAction(id);
        }}
      />
    </div>
  );
}
