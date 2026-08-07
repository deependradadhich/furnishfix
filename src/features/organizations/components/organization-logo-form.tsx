"use client";

import { useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  updateOrganizationLogoAction,
  removeOrganizationLogoAction,
} from "@/features/organizations/actions/update-branding";
import { toast } from "@/stores/toast-store";

export function OrganizationLogoForm({
  initialLogoUrl,
  disabled = false,
}: {
  initialLogoUrl: string | null;
  disabled?: boolean;
}) {
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("logo", file);
      await updateOrganizationLogoAction(formData);
      setLogoUrl(URL.createObjectURL(file));
      toast.success("Logo updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't update logo");
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    setLoading(true);
    try {
      await removeOrganizationLogoAction();
      setLogoUrl(null);
      toast.success("Logo removed");
    } catch {
      toast.error("Couldn't remove logo");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-input border border-border bg-background">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt="Company logo" className="size-full object-contain" />
        ) : (
          <ImageOff className="size-5 text-ink-muted" />
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={loading}
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {logoUrl ? "Replace logo" : "Upload logo"}
          </Button>
          {logoUrl && (
            <Button type="button" variant="ghost" size="sm" disabled={disabled || loading} onClick={handleRemove}>
              Remove
            </Button>
          )}
        </div>
        <p className="text-caption text-ink-muted">PNG, JPEG, GIF, WEBP, or SVG. Up to 2MB.</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
