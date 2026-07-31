import { randomBytes } from "crypto";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import type { StorageProvider, UploadInput, UploadResult } from "@/lib/storage/provider";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

function sanitizeFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export class LocalStorageProvider implements StorageProvider {
  async upload(input: UploadInput): Promise<UploadResult> {
    const dir = path.join(UPLOAD_ROOT, input.organizationId);
    await mkdir(dir, { recursive: true });

    const key = `${input.organizationId}/${randomBytes(8).toString("hex")}-${sanitizeFilename(input.filename)}`;
    await writeFile(path.join(UPLOAD_ROOT, key), input.buffer);

    return { key, url: `/api/files/${key}`, size: input.buffer.byteLength };
  }

  async delete(key: string): Promise<void> {
    await unlink(path.join(UPLOAD_ROOT, key)).catch(() => {});
  }
}
