"use client";

import { StarIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Toggle } from "@/components/ui/toggle";
import { createId } from "@/features/studio/lib/ids";
import { useStudio } from "@/features/studio/lib/store";
import type { VideoKpi } from "@/features/studio/lib/types";

/** Picks KPIs for one video. Selections are copies, detached from the library. */
export function KpiPicker({ value, onChange }: { value: VideoKpi[]; onChange: (next: VideoKpi[]) => void }) {
  const { kpis } = useStudio();
  return (
    <ul className="grid w-full gap-2 sm:grid-cols-2">
      {kpis.filter((k) => !k.archived).map((kpi) => {
        const picked = value.find((v) => v.libraryKpiId === kpi.id);
        return (
          <li className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2" key={kpi.id}>
            <Label className="min-w-0 flex-1 font-normal">
              <Checkbox
                checked={!!picked}
                onCheckedChange={(checked) =>
                  onChange(
                    checked
                      ? [...value, { id: createId("vk"), libraryKpiId: kpi.id, name: kpi.name, important: false }]
                      : value.filter((v) => v.libraryKpiId !== kpi.id),
                  )
                }
              />
              <span className="truncate">{kpi.name}</span>
            </Label>
            <Toggle
              aria-label={`Mark ${kpi.name} as important`}
              disabled={!picked}
              onPressedChange={(important) => onChange(value.map((v) => (v.libraryKpiId === kpi.id ? { ...v, important } : v)))}
              pressed={picked?.important ?? false}
              size="sm"
            >
              <StarIcon className={picked?.important ? "fill-warning text-warning" : undefined} />
            </Toggle>
          </li>
        );
      })}
    </ul>
  );
}
