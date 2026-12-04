import { createId } from "@/features/studio/lib/ids";
import type { StudioState, Style, VideoStyle } from "@/features/studio/lib/types";

/** What a brief points at: a whole style, or only some of its references. */
export interface StyleAttachment {
  styleId: string;
  /** null attaches the whole style. */
  referenceIds: string[] | null;
}

/**
 * Same rule as SOPs: a video keeps its own copy, so later library edits never
 * change an existing brief. Suggestions that aren't approved are never copied.
 * BACKEND: insert into public.video_styles with the snapshot as jsonb.
 */
export function copyStyle(style: Style, referenceIds: string[] | null, id: string): VideoStyle {
  const approved = style.references.filter((r) => r.status === "approved");
  return structuredClone({
    id,
    styleId: style.id,
    name: style.name,
    format: style.format,
    summary: style.summary,
    guide: style.guide,
    doList: style.doList,
    avoidList: style.avoidList,
    references: referenceIds ? approved.filter((r) => referenceIds.includes(r.id)) : approved,
    partial: referenceIds !== null,
    openedBy: [],
  });
}

export function snapshotStyles(d: StudioState, attachments: StyleAttachment[]): VideoStyle[] {
  return attachments.flatMap((a) => {
    const style = d.styles.find((s) => s.id === a.styleId);
    return style ? [copyStyle(style, a.referenceIds, createId("vstyle"))] : [];
  });
}

/** Whole-style picks win over single references of the same style. */
export function mergeAttachments(list: StyleAttachment[]): StyleAttachment[] {
  const byStyle = new Map<string, Set<string> | null>();
  for (const { styleId, referenceIds } of list) {
    const current = byStyle.get(styleId);
    if (current === null) continue;
    byStyle.set(styleId, referenceIds ? new Set([...(current ?? []), ...referenceIds]) : null);
  }
  return [...byStyle].map(([styleId, ids]) => ({ styleId, referenceIds: ids ? [...ids] : null }));
}
