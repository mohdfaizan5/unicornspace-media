import type { StudioState, Style, StyleFormat } from "@/features/studio/lib/types";

export const FORMAT_LABEL: Record<StyleFormat, string> = { long_form: "Long-form", short_form: "Short-form", ad: "Ad" };

export const approvedReferences = (style: Style) => style.references.filter((r) => r.status === "approved");
export const suggestedReferences = (style: Style) => style.references.filter((r) => r.status === "suggested");

/** Free tags: whatever is in use anywhere. BACKEND: the public.all_tags view. */
export function allTags(d: Pick<StudioState, "styles" | "docs">): string[] {
  const tags = new Set<string>();
  for (const style of d.styles) {
    style.tags.forEach((t) => tags.add(t));
    style.references.forEach((r) => r.tags.forEach((t) => tags.add(t)));
  }
  d.docs.forEach((doc) => doc.tags.forEach((t) => tags.add(t)));
  return [...tags].sort();
}
