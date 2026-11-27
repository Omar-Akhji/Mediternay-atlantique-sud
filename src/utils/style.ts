import type { HTMLAttributes } from "astro/types";

type Style = HTMLAttributes<"div">["style"] | false | 0;

const EMPTY_STYLE_VALUES = new Set<unknown>([null, undefined, false, ""]);

const declarations = (style: Style): string[] => {
  if (!style) {
    return [];
  }
  if (typeof style === "string") {
    const trimmed = style.trim().replace(/;+$/u, "");
    return trimmed ? [trimmed] : [];
  }
  return Object.entries(style)
    .filter(([, value]) => !EMPTY_STYLE_VALUES.has(value))
    .map(([property, value]) => {
      const name =
        property.startsWith("--") ? property : (
          property.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`)
        );
      return `${name}: ${value}`;
    });
};

/**
 * Joins a component's own inline style with the caller's `style` so neither replaces the other;
 * later styles win. Used by components that set inline custom properties.
 */
export function mergeStyle(...styles: Style[]): string | undefined {
  return styles.flatMap((entry) => declarations(entry)).join("; ") || undefined;
}
