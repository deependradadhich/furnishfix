import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The design system's font-size tokens (text-display, text-h1..h4, text-body,
 * text-small, text-caption — see src/styles/globals.css) share the `text-*`
 * prefix with color utilities like `text-white`. tailwind-merge's default
 * config doesn't know about these custom tokens, so it lumps them into the
 * text-color conflict group and silently drops whichever comes first (e.g.
 * `text-white text-body` collapses to just `text-body`). Registering them
 * under `font-size` here keeps size and color merges independent.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        { text: ["display", "h1", "h2", "h3", "h4", "body", "small", "caption"] },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
