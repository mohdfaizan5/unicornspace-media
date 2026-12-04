"use client";

import { useState } from "react";
import { ArchiveIcon, ArchiveRestoreIcon, PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/ui/toast";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { PageHeader, Pill, Section } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import type { Kpi } from "@/features/studio/lib/types";
import { addKpi, renameKpi, setKpiArchived } from "../lib/actions";

const isTaken = (kpis: Kpi[], name: string, except?: string) =>
  kpis.some((k) => k.id !== except && k.name.toLowerCase() === name.trim().toLowerCase());

function Row({ kpi }: { kpi: Kpi }) {
  const { kpis, videos } = useStudio();
  const [draft, setDraft] = useState<string | null>(null);
  const used = videos.filter((v) => v.kpis.some((k) => k.libraryKpiId === kpi.id)).length;

  return (
    <li className="flex flex-wrap items-center gap-2 py-2.5 first:pt-0 last:pb-0">
      {draft === null ? (
        <>
          <span className="min-w-0 flex-1 truncate text-sm">{kpi.name}</span>
          {kpi.archived && <Pill>Archived</Pill>}
          <span className="text-muted-foreground text-xs">used on {used} videos</span>
          <Button aria-label={`Rename ${kpi.name}`} onClick={() => setDraft(kpi.name)} size="icon-sm" variant="ghost">
            <PencilIcon />
          </Button>
          <Button
            aria-label={kpi.archived ? `Restore ${kpi.name}` : `Remove ${kpi.name}`}
            onClick={() => setKpiArchived(kpi.id, !kpi.archived)}
            size="icon-sm"
            variant="ghost"
          >
            {kpi.archived ? <ArchiveRestoreIcon /> : <ArchiveIcon />}
          </Button>
        </>
      ) : (
        <form
          className="flex w-full gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim() || isTaken(kpis, draft, kpi.id)) {
              return toastManager.add({ title: "Use a unique, non-empty name", type: "error" });
            }
            renameKpi(kpi.id, draft);
            setDraft(null);
          }}
        >
          <Input aria-label="KPI name" autoFocus onChange={(e) => setDraft(e.target.value)} value={draft} />
          <Button type="submit">Save</Button>
          <Button onClick={() => setDraft(null)} variant="ghost">Cancel</Button>
        </form>
      )}
    </li>
  );
}

function Library() {
  const { kpis } = useStudio();
  const [name, setName] = useState("");

  return (
    <>
      <PageHeader description="Changes apply to future assignments only. Existing videos keep their own copies." title="KPI library" />
      <Section title="Add a KPI">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            if (isTaken(kpis, name)) return toastManager.add({ title: "That KPI already exists", type: "error" });
            addKpi(name);
            setName("");
          }}
        >
          <Input aria-label="New KPI name" onChange={(e) => setName(e.target.value)} placeholder="e.g. Colour grade" value={name} />
          <Button type="submit">
            <PlusIcon aria-hidden /> Add
          </Button>
        </form>
      </Section>
      <Section title="All KPIs">
        <ul className="divide-y">
          {kpis.map((k) => <Row key={k.id} kpi={k} />)}
        </ul>
      </Section>
    </>
  );
}

export const KpiLibrary = () => (
  <RequirePermission permission="kpis:manage">
    <Library />
  </RequirePermission>
);
