import { createId } from "@/features/studio/lib/ids";
import { getState, mutate } from "@/features/studio/lib/store";
import type { ReviewDecision, TimestampComment } from "@/features/studio/lib/types";
import { logHistory, type Result } from "@/features/videos/lib/actions";

export interface ReviewInput {
  decision: ReviewDecision;
  ratings: Record<string, number>;
  feedback: string;
  comments: TimestampComment[];
  improveKpiIds: string[];
  revisionItems: string[];
}

/**
 * BACKEND: one transaction — insert public.reviews, review_ratings,
 * review_comments, revision_items; move the video to 'approved' or 'revisions';
 * append history. Reviews are append-only (PRD rules 1-3).
 */
export function submitReview(videoId: string, input: ReviewInput): Result {
  const video = getState().videos.find((v) => v.id === videoId);
  if (!video || video.status !== "in_review") return { ok: false, error: "This video isn't awaiting review." };
  if (video.kpis.some((k) => !input.ratings[k.id])) return { ok: false, error: "Rate every KPI before deciding." };
  const revisions = input.decision === "revisions";
  const items = input.revisionItems.map((t) => t.trim()).filter(Boolean);
  if (revisions && items.length === 0) return { ok: false, error: "Add at least one revision checklist item." };

  mutate((d) => {
    const v = d.videos.find((x) => x.id === videoId)!;
    const submission = v.submissions.at(-1)!;
    const now = new Date().toISOString();
    v.reviews.push({
      id: createId("rev"),
      round: submission.round,
      submissionId: submission.id,
      reviewerId: d.sessionUserId ?? "system",
      createdAt: now,
      decision: input.decision,
      ratings: v.kpis.map((k) => ({ kpiId: k.id, score: input.ratings[k.id] })),
      feedback: input.feedback.trim(),
      comments: input.comments,
      improveKpiIds: revisions ? input.improveKpiIds : [],
      revisionChecklist: revisions ? items.map((title) => ({ id: createId("ri"), title, done: false })) : [],
    });
    v.status = revisions ? "revisions" : "approved";
    if (!revisions) v.approvedAt = now;
    logHistory(d, v, "review", revisions ? `Requested revisions on round ${submission.round}` : `Approved round ${submission.round}`);
  });
  return { ok: true };
}
