import { createId } from "@/features/studio/lib/ids";
import { mutate } from "@/features/studio/lib/store";
import type { IdeaStatus } from "@/features/studio/lib/types";

// BACKEND: public.ideas and public.idea_comments.
export function createIdea(input: { title: string; description: string; referenceLinks: string[] }): string {
  const id = createId("idea");
  mutate((d) => {
    d.ideas.unshift({
      ...input,
      id,
      status: "backlog",
      createdBy: d.sessionUserId ?? "system",
      createdAt: new Date().toISOString(),
      comments: [],
    });
  });
  return id;
}

/** "converted" is only ever set by createVideo(). */
export function setIdeaStatus(id: string, status: Exclude<IdeaStatus, "converted">) {
  mutate((d) => {
    const idea = d.ideas.find((i) => i.id === id);
    if (idea && idea.status !== "converted") idea.status = status;
  });
}

export function addIdeaComment(id: string, body: string) {
  mutate((d) => {
    d.ideas.find((i) => i.id === id)?.comments.push({
      id: createId("ic"),
      authorId: d.sessionUserId ?? "system",
      body: body.trim(),
      createdAt: new Date().toISOString(),
    });
  });
}
