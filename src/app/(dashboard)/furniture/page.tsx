import type { Metadata } from "next";
import { requireOrgMember } from "@/server/auth/session";
import { hasCompanyPermission } from "@/server/authorization/permission-service";
import { getFurnitureList } from "@/server/furniture/service";
import { CatalogGrid } from "@/components/dashboard/catalog-grid";
import {
  createFurnitureAction,
  updateFurnitureAction,
  deleteFurnitureAction,
} from "@/features/furniture/actions/manage-furniture";

export const metadata: Metadata = { title: "Furniture — FurnishFix" };

export default async function FurniturePage() {
  // Anyone in the org can browse the shared catalog; editing it is a
  // curated, company-level privilege (Design Head / Procurement Head / Owner).
  const { session, membership } = await requireOrgMember();
  const canEdit = await hasCompanyPermission(session.user.id, membership.organizationId, "material.edit");
  const furniture = await getFurnitureList(membership.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Furniture</h1>
        <p className="text-body text-ink-muted">
          Your shared furniture catalog — pull these into any room&apos;s moodboard.
        </p>
      </div>
      <CatalogGrid
        items={furniture}
        kind="furniture"
        canEdit={canEdit}
        itemLabel="Furniture"
        onCreate={async (values) => {
          "use server";
          await createFurnitureAction(values);
        }}
        onUpdate={async (id, values) => {
          "use server";
          await updateFurnitureAction(id, values);
        }}
        onDelete={async (id) => {
          "use server";
          await deleteFurnitureAction(id);
        }}
      />
    </div>
  );
}
