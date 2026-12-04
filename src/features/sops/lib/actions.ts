import { createId } from "@/features/studio/lib/ids";
import { mutate } from "@/features/studio/lib/store";
import type { ChecklistNode } from "@/features/studio/lib/types";
import { copyChecklist, pruneEmpty } from "./checklist";

export interface SopInput {
  title: string;
  description: string;
  items: ChecklistNode[];
}

// BACKEND: upsert public.sops and replace its public.sop_items rows in one
// transaction. Never touches public.video_checklist_items.
export function saveSop(input: SopInput, id?: string): string {
  const sopId = id ?? createId("sop");
  mutate((d) => {
    const next = {
      id: sopId,
      title: input.title.trim(),
      description: input.description.trim(),
      items: pruneEmpty(input.items),
      updatedAt: new Date().toISOString(),
    };
    const index = d.sops.findIndex((s) => s.id === sopId);
    if (index === -1) d.sops.unshift(next);
    else d.sops[index] = next;
  });
  return sopId;
}

export function duplicateSop(id: string) {
  mutate((d) => {
    const sop = d.sops.find((s) => s.id === id);
    if (!sop) return;
    d.sops.unshift({
      ...sop,
      id: createId("sop"),
      title: `${sop.title} (copy)`,
      items: copyChecklist(sop.items),
      updatedAt: new Date().toISOString(),
    });
  });
}

export function deleteSop(id: string) {
  mutate((d) => void (d.sops = d.sops.filter((s) => s.id !== id)));
}
