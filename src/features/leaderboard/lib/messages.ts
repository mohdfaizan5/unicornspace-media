import type { EditorStats } from "@/features/editors/lib/stats";

/** Plain-language gaps between `me` and the rest of a ranked list. */
export function comparisonMessages(ranked: EditorStats[], myId: string, period = "overall"): string[] {
  const index = ranked.findIndex((s) => s.editor.id === myId);
  if (index === -1) return [];
  const me = ranked[index];
  const top = ranked[0];
  if (index === 0) {
    return me.approved > 0 ? ["You're the top performer. Brilliant work, keep it up!"] : ["No approved videos in this period yet."];
  }

  const first = (s: EditorStats) => s.editor.name.split(" ")[0];
  const messages: string[] = [];
  if (top.avgRating !== null && me.avgRating !== null && top.avgRating - me.avgRating >= 0.05) {
    messages.push(`${first(top)} has ${(top.avgRating - me.avgRating).toFixed(1)} points higher average ratings than you.`);
  }
  const busiest = [...ranked].sort((a, b) => b.approved - a.approved)[0];
  if (busiest.approved > me.approved) {
    const gap = busiest.approved - me.approved;
    messages.push(`${first(busiest)} has completed ${gap} more video${gap === 1 ? "" : "s"} ${period}.`);
  }
  if (top.avgRevisions !== null && me.avgRevisions !== null && me.avgRevisions - top.avgRevisions >= 0.05) {
    messages.push(`You need ${(me.avgRevisions - top.avgRevisions).toFixed(1)} fewer revisions per video to match the top performer.`);
  }
  return messages.length ? messages : ["You're neck and neck with the top performer."];
}
