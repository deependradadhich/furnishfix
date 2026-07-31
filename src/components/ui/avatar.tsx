import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-medium text-primary overflow-hidden",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-8 text-small",
        md: "size-9 text-small",
        lg: "size-11 text-h4",
        xl: "size-14 text-h3",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const AVATAR_PALETTE = [
  { bg: "bg-primary-soft", text: "text-primary" },
  { bg: "bg-success-soft", text: "text-success" },
  { bg: "bg-warning-soft", text: "text-warning" },
  { bg: "bg-danger-soft", text: "text-danger" },
  { bg: "bg-info-soft", text: "text-info" },
];

function paletteFor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export interface AvatarProps extends VariantProps<typeof avatarVariants> {
  name: string;
  image?: string | null;
  status?: "online" | "away" | "busy" | "offline";
  className?: string;
}

const STATUS_COLOR = {
  online: "bg-success",
  away: "bg-warning",
  busy: "bg-danger",
  offline: "bg-ink-muted",
};

export function Avatar({ name, image, size, status, className }: AvatarProps) {
  const palette = paletteFor(name || "?");
  return (
    <span className={cn("relative inline-flex", className)}>
      <AvatarPrimitive.Root
        className={cn(avatarVariants({ size }), palette.bg, palette.text)}
      >
        {image && <AvatarPrimitive.Image src={image} alt={name} className="size-full object-cover" />}
        <AvatarPrimitive.Fallback delayMs={image ? 400 : 0}>
          {initials(name || "?")}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
      {status && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-surface",
            STATUS_COLOR[status],
          )}
        />
      )}
    </span>
  );
}

export function AvatarStack({
  people,
  max = 3,
}: {
  people: { id: string; name: string; image?: string | null }[];
  max?: number;
}) {
  const shown = people.slice(0, max);
  const overflow = people.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((person) => (
        <Avatar
          key={person.id}
          name={person.name}
          image={person.image}
          size="sm"
          className="ring-2 ring-surface rounded-full"
        />
      ))}
      {overflow > 0 && (
        <span className="relative z-10 flex size-8 items-center justify-center rounded-full bg-background text-small font-medium text-ink-secondary ring-2 ring-surface">
          +{overflow}
        </span>
      )}
    </div>
  );
}
