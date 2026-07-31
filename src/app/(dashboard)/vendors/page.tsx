import type { Metadata } from "next";
import { requireOrgMember } from "@/server/auth/session";
import { hasCompanyPermission } from "@/server/authorization/permission-service";
import { getVendors } from "@/server/vendor/service";
import { VendorGrid } from "@/features/vendors/components/vendor-grid";
import {
  createVendorAction,
  updateVendorAction,
  deleteVendorAction,
} from "@/features/vendors/actions/manage-vendor";

export const metadata: Metadata = { title: "Vendors — FurnishFix" };

export default async function VendorsPage() {
  // Anyone in the org can browse the directory; editing it is a curated,
  // company-level privilege (Procurement Head / Owner), same as Materials.
  const { session, membership } = await requireOrgMember();
  const canEdit = await hasCompanyPermission(session.user.id, membership.organizationId, "vendor.manage");
  const vendors = await getVendors(membership.organizationId);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h1 font-bold text-ink">Vendors</h1>
        <p className="text-body text-ink-muted">Your vendor directory for purchase orders.</p>
      </div>
      <VendorGrid
        vendors={vendors}
        canEdit={canEdit}
        onCreate={async (values) => {
          "use server";
          await createVendorAction(values);
        }}
        onUpdate={async (id, values) => {
          "use server";
          await updateVendorAction(id, values);
        }}
        onDelete={async (id) => {
          "use server";
          await deleteVendorAction(id);
        }}
      />
    </div>
  );
}
