export interface UploadInput {
  buffer: Buffer;
  filename: string;
  organizationId: string;
  mimeType: string;
}

export interface UploadResult {
  key: string;
  url: string;
  size: number;
}

/**
 * Storage abstraction — the rest of the app only ever talks to this interface.
 * Swap LocalStorageProvider for an S3 / R2 / Supabase implementation later
 * without touching any feature code.
 */
export interface StorageProvider {
  upload(input: UploadInput): Promise<UploadResult>;
  delete(key: string): Promise<void>;
}
