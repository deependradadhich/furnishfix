"use server";

import { revalidatePath } from "next/cache";
import { requirePlatformAdmin } from "@/server/auth/platform-session";
import { updateDemoRequestStatus } from "@/server/platform/service";

export async function approveDemoRequestAction(demoRequestId: string) {
  await requirePlatformAdmin();
  await updateDemoRequestStatus(demoRequestId, "APPROVED");
  revalidatePath("/super-admin");
  revalidatePath("/super-admin/demo-requests");
}

export async function rejectDemoRequestAction(demoRequestId: string) {
  await requirePlatformAdmin();
  await updateDemoRequestStatus(demoRequestId, "REJECTED");
  revalidatePath("/super-admin");
  revalidatePath("/super-admin/demo-requests");
}
