import { can, canWorkOn } from "@/features/auth/lib/permissions";
import { createId } from "@/features/studio/lib/ids";
import { getState, mutate } from "@/features/studio/lib/store";
import type { StudioState, Style, StyleReference } from "@/features/studio/lib/types";
import { logHistory } from "@/features/videos/lib/actions";
import { snapshotStyles, type StyleAttachment } from "./copy";

/**
 * BACKEND: each export becomes a server action that reads the session, checks the
 * permission shown here again, validates with zod and writes in one transaction.
 */
const sessionUser = (d: StudioState) => d.users.find((u) => u.id === d.sessionUserId);
const canManage = (d: StudioState) => {
  const user = sessionUser(d);
  return !!user && can(user, "styles:manage");
};

export type StyleInput = Omit<Style, "id" | "references" | "updatedAt">;

export function saveStyle(input: StyleInput, styleId?: string): string {
  const id = styleId ?? createId("style");
  mutate((d) => {
    if (!canManage(d)) return;
    const updatedAt = new Date().toISOString();
    const existing = d.styles.find((s) => s.id === id);
    if (existing) Object.assign(existing, input, { updatedAt });
    else d.styles.unshift({ ...input, id, references: [], updatedAt });
  });
  return id;
}

export function deleteStyle(styleId: string) {
  mutate((d) => {
    if (canManage(d)) d.styles = d.styles.filter((s) => s.id !== styleId);
  });
}

export type ReferenceInput = Pick<StyleReference, "kind" | "title" | "caption" | "tags" | "imageKey" | "videoUrl">;

/** Managers publish directly; everyone else creates a suggestion. */
export function addReference(styleId: string, input: ReferenceInput) {
  mutate((d) => {
    const style = d.styles.find((s) => s.id === styleId);
    if (!style || !d.sessionUserId) return;
    style.references.push({
      ...input,
      id: createId("ref"),
      status: canManage(d) ? "approved" : "suggested",
      addedBy: d.sessionUserId,
      createdAt: new Date().toISOString(),
    });
    style.updatedAt = new Date().toISOString();
  });
}

export function approveReference(styleId: string, referenceId: string) {
  mutate((d) => {
    if (!canManage(d)) return;
    const reference = d.styles.find((s) => s.id === styleId)?.references.find((r) => r.id === referenceId);
    if (reference) reference.status = "approved";
  });
}

/** Managers remove or decline anything; authors can withdraw their own suggestion. */
export function removeReference(styleId: string, referenceId: string) {
  mutate((d) => {
    const style = d.styles.find((s) => s.id === styleId);
    const reference = style?.references.find((r) => r.id === referenceId);
    if (!style || !reference) return;
    const ownSuggestion = reference.status === "suggested" && reference.addedBy === d.sessionUserId;
    if (canManage(d) || ownSuggestion) style.references = style.references.filter((r) => r.id !== referenceId);
  });
}

export function attachStyle(videoId: string, attachment: StyleAttachment) {
  mutate((d) => {
    const video = d.videos.find((v) => v.id === videoId);
    if (!video || video.styles.some((s) => s.styleId === attachment.styleId)) return;
    const [snapshot] = snapshotStyles(d, [attachment]);
    if (!snapshot) return;
    video.styles.push(snapshot);
    logHistory(d, video, "style", `Attached the style “${snapshot.name}” to the brief`);
  });
}

export function detachStyle(videoId: string, videoStyleId: string) {
  mutate((d) => {
    const video = d.videos.find((v) => v.id === videoId);
    const snapshot = video?.styles.find((s) => s.id === videoStyleId);
    if (!video || !snapshot) return;
    video.styles = video.styles.filter((s) => s.id !== videoStyleId);
    logHistory(d, video, "style", `Removed the style “${snapshot.name}” from the brief`);
  });
}

/** Studying isn't mandatory; we only record that an assigned editor opened it. */
export function markStyleOpened(videoId: string, videoStyleId: string) {
  const current = getState();
  const user = sessionUser(current);
  const video = current.videos.find((v) => v.id === videoId);
  const snapshot = video?.styles.find((s) => s.id === videoStyleId);
  if (!user || !video || !snapshot || !canWorkOn(user, video) || snapshot.openedBy.some((o) => o.userId === user.id)) return;
  mutate((d) => {
    d.videos
      .find((v) => v.id === videoId)
      ?.styles.find((s) => s.id === videoStyleId)
      ?.openedBy.push({ userId: user.id, at: new Date().toISOString() });
  });
}
