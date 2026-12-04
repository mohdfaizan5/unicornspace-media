import type { ChecklistNode, User, Video, VideoStatus } from "@/features/studio/lib/types";

export const STATUS_LABEL: Record<VideoStatus, string> = {
  idea: "Idea",
  scripting: "Scripting",
  editing: "Editing",
  in_review: "In Review",
  revisions: "Revisions",
  approved: "Approved",
};

/** Stages a card can be moved between by hand. The rest are driven by submit/review. */
export const MANUAL_STATUSES: VideoStatus[] = ["idea", "scripting", "editing"];

const average = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;

/**
 * PRD rule 7: average of KPI ratings across ALL review rounds.
 * Starred KPIs are visual only and carry no extra weight.
 * BACKEND: this is the `video_stats` view in db/migrations.
 */
export const videoRating = (video: Video) =>
  average(video.reviews.flatMap((r) => r.ratings.map((x) => x.score)));

/** Average of one review round. */
export const roundRating = (ratings: { score: number }[]) => average(ratings.map((r) => r.score));

/** Every "send back for revisions" counts as one iteration. */
export const revisionCount = (video: Video) =>
  video.reviews.filter((r) => r.decision === "revisions").length;

/** Overdue is an indicator only; it never changes status. */
export const isOverdue = (video: Video, now = Date.now()) =>
  video.status !== "approved" && new Date(video.deadline).getTime() < now;

export const isAssigned = (video: Video, userId: string) =>
  video.primaryEditorId === userId || video.additionalEditorIds.includes(userId);

export const visibleVideos = (videos: Video[], user: User) =>
  user.role === "editor" ? videos.filter((v) => isAssigned(v, user.id)) : videos;

export function checklistProgress(nodes: ChecklistNode[]) {
  let total = 0;
  let done = 0;
  let requiredLeft = 0;
  const walk = (list: ChecklistNode[], parentRequired: boolean) => {
    for (const node of list) {
      const required = parentRequired && node.required;
      if (node.children.length) walk(node.children, required);
      else {
        total++;
        if (node.done) done++;
        else if (required) requiredLeft++;
      }
    }
  };
  walk(nodes, true);
  return { total, done, requiredLeft, percent: total ? Math.round((done / total) * 100) : 100 };
}

export const openRevisionItems = (video: Video) =>
  video.status === "revisions" ? (video.reviews.at(-1)?.revisionChecklist ?? []) : [];
