import { can } from "@/features/auth/lib/permissions";
import { createId } from "@/features/studio/lib/ids";
import { mutate } from "@/features/studio/lib/store";
import type { LearningDoc, User } from "@/features/studio/lib/types";

/**
 * Everyone reads. Anyone can write notes and edit their own; lesson plans, and
 * other people's notes, belong to admins and managers.
 * BACKEND: server actions over public.docs, doc_steps and doc_links that repeat
 * these checks against the session user.
 */
export const canCreate = (user: User, kind: LearningDoc["kind"]) => kind === "note" || can(user, "learning:manage");
export const canEdit = (user: User, doc: LearningDoc) =>
  can(user, "learning:manage") || (doc.kind === "note" && doc.createdBy === user.id);

export type DocInput = Pick<LearningDoc, "kind" | "title" | "summary" | "content" | "steps" | "tags">;

export function saveDoc(input: DocInput, docId?: string): string {
  const id = docId ?? createId("doc");
  mutate((d) => {
    const user = d.users.find((u) => u.id === d.sessionUserId);
    if (!user) return;
    const updatedAt = new Date().toISOString();
    const existing = d.docs.find((doc) => doc.id === id);
    if (existing) {
      if (canEdit(user, existing)) Object.assign(existing, input, { kind: existing.kind, updatedAt });
    } else if (canCreate(user, input.kind)) {
      d.docs.unshift({ ...input, id, createdBy: user.id, updatedAt });
    }
  });
  return id;
}

export function deleteDoc(docId: string) {
  mutate((d) => {
    const user = d.users.find((u) => u.id === d.sessionUserId);
    const doc = d.docs.find((item) => item.id === docId);
    if (user && doc && canEdit(user, doc)) d.docs = d.docs.filter((item) => item.id !== docId);
  });
}
