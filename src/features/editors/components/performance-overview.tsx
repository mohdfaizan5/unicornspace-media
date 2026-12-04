"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarList, Section, StatCard, StatGrid } from "@/features/studio/components/ui-bits";
import { formatScore } from "@/features/studio/lib/format";
import { useStudio } from "@/features/studio/lib/store";
import { activeEditors, editorStats, rankEditors, summarise } from "../lib/stats";
import { useRangeFilter } from "./range-filter";

/** Team overview for videos approved within the selected period. */
export function PerformanceOverview() {
  const { users, videos } = useStudio();
  const { range, label, control } = useRangeFilter("month");
  // "All time" still means completed work here.
  const window = range ?? { from: 0, to: Number.MAX_SAFE_INTEGER };
  const ranked = rankEditors(activeEditors(users).map((e) => editorStats(e, videos, window)));
  const completed = ranked.flatMap((s) => s.videos);
  const team = summarise(completed);
  const top = ranked[0]?.approved ? ranked[0].editor.name : "—";
  const rows = (pick: (s: (typeof ranked)[number]) => number | null) =>
    ranked.map((s) => ({ id: s.editor.id, label: s.editor.name, value: pick(s) }));

  return (
    <>
      {control}
      <StatGrid>
        <StatCard label={`Completed ${label}`} value={completed.length} />
        <StatCard label="Highest performer" value={<span className="text-lg">{top}</span>} />
        <StatCard label="Team average rating" value={formatScore(team.avgRating)} />
        <StatCard label="Revisions per video" value={formatScore(team.avgRevisions)} />
      </StatGrid>
      <div className="grid gap-4 xl:grid-cols-3">
        <Section title="Videos completed">
          <BarList rows={rows((s) => s.approved)} />
        </Section>
        <Section title="Average rating">
          <BarList format={(v) => v.toFixed(1)} max={10} rows={rows((s) => s.avgRating)} />
        </Section>
        <Section description="Lower is better" title="Revisions per video">
          <BarList format={(v) => v.toFixed(1)} rows={rows((s) => s.avgRevisions)} />
        </Section>
      </div>
      <Section title="Editor comparison">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Editor</TableHead>
              <TableHead className="text-end">Completed</TableHead>
              <TableHead className="text-end">Avg rating</TableHead>
              <TableHead className="text-end">Avg revisions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ranked.map((s) => (
              <TableRow key={s.editor.id}>
                <TableCell>{s.editor.name}</TableCell>
                <TableCell className="text-end tabular-nums">{s.approved}</TableCell>
                <TableCell className="text-end tabular-nums">{formatScore(s.avgRating)}</TableCell>
                <TableCell className="text-end tabular-nums">{formatScore(s.avgRevisions)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}
