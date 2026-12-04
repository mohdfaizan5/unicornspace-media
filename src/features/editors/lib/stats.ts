import type { User, Video } from "@/features/studio/lib/types";
import { revisionCount, videoRating } from "@/features/videos/lib/selectors";

/** Half-open time window. `null` means all time. */
export type DateRange = { from: number; to: number } | null;
export type RangePreset = "week" | "month" | "custom" | "all";

export interface EditorStats {
  editor: User;
  assigned: number;
  approved: number;
  inProgress: number;
  awaitingRevisions: number;
  avgRating: number | null;
  avgRevisions: number | null;
  videos: Video[];
}

const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);

export function inRange(iso: string | undefined, range: DateRange) {
  if (!range) return true;
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= range.from && t < range.to;
}

export function summarise(videos: Video[]) {
  const rated = videos.map(videoRating).filter((r): r is number => r !== null);
  const reviewed = videos.filter((v) => v.reviews.length);
  return { avgRating: mean(rated), avgRevisions: mean(reviewed.map(revisionCount)) };
}

/**
 * Performance credit goes to the PRIMARY editor only.
 * With a range, only videos approved inside it are counted.
 * BACKEND: public.video_stats view grouped by primary_editor_id.
 */
export function editorStats(editor: User, videos: Video[], range: DateRange = null): EditorStats {
  const own = videos.filter((v) => v.primaryEditorId === editor.id);
  const scoped = range ? own.filter((v) => v.status === "approved" && inRange(v.approvedAt, range)) : own;
  return {
    editor,
    assigned: scoped.length,
    approved: scoped.filter((v) => v.status === "approved").length,
    inProgress: scoped.filter((v) => ["scripting", "editing", "in_review"].includes(v.status)).length,
    awaitingRevisions: scoped.filter((v) => v.status === "revisions").length,
    ...summarise(scoped),
    videos: scoped,
  };
}

export const activeEditors = (users: User[]) => users.filter((u) => u.role === "editor" && u.status === "approved");

/** Rating first, then volume, then fewer revisions. Unrated editors sink. */
export const rankEditors = (stats: EditorStats[]) =>
  [...stats].sort(
    (a, b) =>
      (b.avgRating ?? -1) - (a.avgRating ?? -1) ||
      b.approved - a.approved ||
      (a.avgRevisions ?? Infinity) - (b.avgRevisions ?? Infinity),
  );

export function presetRange(preset: RangePreset, custom?: { from?: Date; to?: Date }): DateRange {
  if (preset === "all") return null;
  const now = new Date();
  const startOfDay = (d: Date, offset = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset);
  const tomorrow = startOfDay(now, 1).getTime();
  if (preset === "week") return { from: startOfDay(now, -((now.getDay() + 6) % 7)).getTime(), to: tomorrow };
  if (preset === "month") return { from: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), to: tomorrow };
  if (!custom?.from) return null;
  return { from: startOfDay(custom.from).getTime(), to: startOfDay(custom.to ?? custom.from, 1).getTime() };
}
