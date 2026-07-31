"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function ColorPaletteEditor({
  colors,
  canEdit,
  onChange,
}: {
  colors: string[];
  canEdit: boolean;
  onChange: (colors: string[]) => Promise<void>;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("#4F46E5");
  const [saving, setSaving] = useState(false);

  async function commit(next: string[]) {
    setSaving(true);
    try {
      await onChange(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {colors.map((color) => (
        <div key={color} className="group relative">
          <div
            className="size-9 rounded-full border border-border"
            style={{ backgroundColor: color }}
            title={color}
          />
          {canEdit && (
            <button
              onClick={() => commit(colors.filter((c) => c !== color))}
              disabled={saving}
              className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-ink text-white opacity-0 transition-opacity group-hover:opacity-100"
            >
              <X className="size-2.5" />
            </button>
          )}
        </div>
      ))}

      {canEdit && (
        <>
          {adding ? (
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="size-9 cursor-pointer rounded-full border border-border"
              />
              <button
                onClick={async () => {
                  await commit([...colors, draft]);
                  setAdding(false);
                }}
                disabled={saving}
                className={cn(
                  "rounded-button bg-primary px-2.5 py-1.5 text-small font-medium text-white hover:bg-primary-hover",
                  saving && "opacity-50",
                )}
              >
                Add
              </button>
              <button
                onClick={() => setAdding(false)}
                className="text-small text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="flex size-9 items-center justify-center rounded-full border border-dashed border-border text-ink-muted hover:border-primary/40 hover:text-primary"
            >
              <Plus className="size-4" />
            </button>
          )}
        </>
      )}
    </div>
  );
}
