import type { OrganizationStatus } from "@/generated/prisma/enums";

export function nextStatusActions(current: OrganizationStatus): { label: string; status: OrganizationStatus }[] {
  const actions: { label: string; status: OrganizationStatus }[] = [];
  if (current !== "ACTIVE") actions.push({ label: "Activate", status: "ACTIVE" });
  if (current !== "SUSPENDED") actions.push({ label: "Suspend", status: "SUSPENDED" });
  if (current !== "INACTIVE") actions.push({ label: "Deactivate", status: "INACTIVE" });
  if (current !== "ARCHIVED") actions.push({ label: "Archive", status: "ARCHIVED" });
  return actions;
}
