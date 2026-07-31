import type { StorageProvider } from "@/lib/storage/provider";
import { LocalStorageProvider } from "@/lib/storage/local-provider";

export const storage: StorageProvider = new LocalStorageProvider();
