import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requireAuth } from "@/server/auth/session";
import { getAttachmentByKey, canAccessAttachment } from "@/server/file/service";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const session = await requireAuth();

  const key = segments.join("/");
  const organizationId = segments[0];
  if (!organizationId || key.includes("..")) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const attachment = await getAttachmentByKey(organizationId, key);
  if (!attachment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const allowed = await canAccessAttachment(session.user.id, attachment);
  if (!allowed) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const buffer = await readFile(path.join(UPLOAD_ROOT, key));
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": attachment.mimeType,
        "Content-Disposition": `inline; filename="${attachment.filename}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
