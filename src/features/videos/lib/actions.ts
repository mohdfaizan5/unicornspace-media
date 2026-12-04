import { setDone, updateNode } from "@/features/sops/lib/checklist";
import { snapshotStyles, type StyleAttachment } from "@/features/styles/lib/copy";
import { createId } from "@/features/studio/lib/ids";
import { getState, mutate } from "@/features/studio/lib/store";
import type { ChecklistNode, HistoryEvent, StudioState, Video, VideoKpi, VideoStatus } from "@/features/studio/lib/types";
import { isDriveOrYouTubeLink } from "./links";
import { checklistProgress, MANUAL_STATUSES, openRevisionItems, STATUS_LABEL } from "./selectors";

/**
 * BACKEND: each export becomes a server action that
 *   1. reads the session, 2. checks permission, 3. writes in one transaction,
 *   4. appends public.video_history, 5. revalidates the affected routes.
 */
export type Result = { ok: true } | { ok: false; error: string };

export function logHistory(d: StudioState, video: Video, kind: HistoryEvent["kind"], message: string) {
  video.history.push({
    id: createId("hist"),
    at: new Date().toISOString(),
    actorId: d.sessionUserId ?? "system",
    kind,
    message,
  });
}

function withVideo(videoId: string, recipe: (video: Video, d: StudioState) => void) {
  mutate((d) => {
    const video = d.videos.find((v) => v.id === videoId);
    if (video) recipe(video, d);
  });
}

export interface VideoInput {
  title: string;
  description: string;
  primaryEditorId: string;
  additionalEditorIds: string[];
  referenceLinks: string[];
  styleAttachments: StyleAttachment[];
  sopId?: string;
  sopName: string;
  checklist: ChecklistNode[];
  kpis: VideoKpi[];
  estimateMinutes: number;
  deadline: string;
}

// BACKEND: insert videos + video_editors + video_checklist_items + video_kpis.
export function createVideo(input: VideoInput, fromIdeaId?: string): string {
  const id = createId("vid");
  mutate((d) => {
    const { styleAttachments, ...fields } = input;
    const video: Video = {
      ...fields,
      styles: snapshotStyles(d, styleAttachments),
      id,
      status: "idea",
      createdAt: new Date().toISOString(),
      createdBy: d.sessionUserId ?? "system",
      submissions: [],
      reviews: [],
      history: [],
    };
    logHistory(d, video, "created", "Created the project and assigned the primary editor");
    d.videos.unshift(video);
    const idea = d.ideas.find((i) => i.id === fromIdeaId);
    if (idea) {
      idea.status = "converted";
      idea.videoId = id;
    }
  });
  return id;
}

export function moveVideo(videoId: string, status: VideoStatus): Result {
  const video = getState().videos.find((v) => v.id === videoId);
  if (!video) return { ok: false, error: "Video not found." };
  if (video.status === status) return { ok: true };
  if (!MANUAL_STATUSES.includes(video.status) || !MANUAL_STATUSES.includes(status)) {
    return { ok: false, error: "In Review, Revisions and Approved are set by submitting and reviewing." };
  }
  withVideo(videoId, (v, d) => {
    v.status = status;
    logHistory(d, v, "status", `Moved to ${STATUS_LABEL[status]}`);
  });
  return { ok: true };
}

// BACKEND: PRD rule 4 — every assignment change is recorded.
export function updateAssignment(
  videoId: string,
  patch: Pick<Video, "primaryEditorId" | "additionalEditorIds" | "deadline" | "estimateMinutes">,
) {
  withVideo(videoId, (v, d) => {
    const name = (id: string) => d.users.find((u) => u.id === id)?.name ?? "Unknown";
    const names = (ids: string[]) => ids.map(name).join(", ") || "none";
    const changes: string[] = [];
    if (patch.primaryEditorId !== v.primaryEditorId) {
      changes.push(`primary editor ${name(v.primaryEditorId)} → ${name(patch.primaryEditorId)}`);
    }
    if (names(patch.additionalEditorIds) !== names(v.additionalEditorIds)) {
      changes.push(`additional editors ${names(v.additionalEditorIds)} → ${names(patch.additionalEditorIds)}`);
    }
    if (patch.deadline !== v.deadline) changes.push("deadline updated");
    if (patch.estimateMinutes !== v.estimateMinutes) changes.push("estimate updated");
    if (!changes.length) return;
    Object.assign(v, patch);
    logHistory(d, v, "assignment", `Changed assignment: ${changes.join("; ")}`);
  });
}

export function toggleChecklistItem(videoId: string, itemId: string, done: boolean) {
  withVideo(videoId, (v) => {
    v.checklist = updateNode(v.checklist, itemId, (n) => setDone(n, done));
  });
}

export function replaceChecklist(videoId: string, checklist: ChecklistNode[]) {
  withVideo(videoId, (v, d) => {
    v.checklist = checklist;
    logHistory(d, v, "checklist", "Edited this video's checklist");
  });
}

export function toggleRevisionItem(videoId: string, itemId: string, done: boolean) {
  withVideo(videoId, (v) => {
    const item = v.reviews.at(-1)?.revisionChecklist.find((i) => i.id === itemId);
    if (item) item.done = done;
  });
}

// BACKEND: insert a NEW public.submissions row per round (never update), set status
// 'in_review'. Re-validate checklist completion server-side.
export function submitVideo(videoId: string, link: string, notes: string): Result {
  const video = getState().videos.find((v) => v.id === videoId);
  if (!video) return { ok: false, error: "Video not found." };
  if (video.status === "in_review" || video.status === "approved") {
    return { ok: false, error: "This video can't be submitted right now." };
  }
  if (checklistProgress(video.checklist).requiredLeft > 0) {
    return { ok: false, error: "Finish every required checklist item first." };
  }
  if (openRevisionItems(video).some((i) => !i.done)) return { ok: false, error: "Finish the revision checklist first." };
  withVideo(videoId, (v, d) => {
    const round = v.submissions.length + 1;
    v.submissions.push({
      id: createId("sub"),
      round,
      link: link.trim(),
      notes: notes.trim(),
      linkRecognised: isDriveOrYouTubeLink(link),
      submittedBy: d.sessionUserId ?? "system",
      submittedAt: new Date().toISOString(),
    });
    v.status = "in_review";
    logHistory(d, v, "submission", `Submitted round ${round}`);
  });
  return { ok: true };
}
