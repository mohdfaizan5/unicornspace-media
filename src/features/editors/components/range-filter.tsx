"use client";

import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import type { DateRange as PickedRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatDay } from "@/features/studio/lib/format";
import { presetRange, type RangePreset } from "../lib/stats";

const PRESETS: { value: RangePreset; label: string }[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom" },
];

export function useRangeFilter(initial: RangePreset = "month") {
  const [preset, setPreset] = useState<RangePreset>(initial);
  const [custom, setCustom] = useState<PickedRange>();
  const range = presetRange(preset, custom);
  // A custom range with nothing picked yet behaves like "all time".
  const label =
    preset === "week" ? "this week" : preset === "month" ? "this month" : preset === "custom" && range ? "in this range" : "overall";

  const control = (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        aria-label="Date range"
        onValueChange={(v) => v[0] && setPreset(v[0] as RangePreset)}
        size="sm"
        value={[preset]}
        variant="outline"
      >
        {PRESETS.map((p) => (
          <ToggleGroupItem key={p.value} value={p.value}>{p.label}</ToggleGroupItem>
        ))}
      </ToggleGroup>
      {preset === "custom" && (
        <Popover>
          <PopoverTrigger render={<Button size="sm" variant="outline" />}>
            <CalendarIcon aria-hidden />
            {custom?.from
              ? `${formatDay(custom.from.toISOString())} – ${formatDay((custom.to ?? custom.from).toISOString())}`
              : "Pick dates"}
          </PopoverTrigger>
          <PopoverPopup>
            <Calendar mode="range" onSelect={setCustom} selected={custom} />
          </PopoverPopup>
        </Popover>
      )}
    </div>
  );

  return { range, label, control };
}
