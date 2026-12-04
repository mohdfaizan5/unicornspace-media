import { createId } from "@/features/studio/lib/ids";
import { mutate } from "@/features/studio/lib/store";

// BACKEND: writes to public.kpis. Videos hold their own copies in public.video_kpis,
// so library edits can never alter existing projects (PRD rule 6).
export function addKpi(name: string) {
  mutate((d) => void d.kpis.push({ id: createId("kpi"), name: name.trim(), archived: false }));
}

export function renameKpi(id: string, name: string) {
  mutate((d) => {
    const kpi = d.kpis.find((k) => k.id === id);
    if (kpi) kpi.name = name.trim();
  });
}

/** Soft delete, so historic references stay intact. */
export function setKpiArchived(id: string, archived: boolean) {
  mutate((d) => {
    const kpi = d.kpis.find((k) => k.id === id);
    if (kpi) kpi.archived = archived;
  });
}
