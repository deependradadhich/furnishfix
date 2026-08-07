"use server";

import { revalidatePath } from "next/cache";
import { createDemoRequest } from "@/server/platform/service";
import { publicDemoRequestSchema } from "@/features/demo-requests/validations/public-request";

/**
 * The app's one deliberate public write — no requireAuth/requireCompanyPermission/
 * requirePlatformAdmin call, by design: this is the public "Request a Demo" form
 * a prospect fills out before they have any account. Standard zod validation only
 * (required fields, email format, length caps) — no CAPTCHA/rate-limiting, an
 * accepted trade-off for this app.
 */
export async function submitDemoRequestAction(input: unknown) {
  const data = publicDemoRequestSchema.parse(input);
  await createDemoRequest(data);

  revalidatePath("/super-admin");
  revalidatePath("/super-admin/demo-requests");
  return { success: true as const };
}
