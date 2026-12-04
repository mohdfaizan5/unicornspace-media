"use client";

import Link from "next/link";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { BarList, EmptyState, PageHeader, UserAvatar } from "@/features/studio/components/ui-bits";
import { formatScore } from "@/features/studio/lib/format";
import { useStudio } from "@/features/studio/lib/store";
import { activeEditors, editorStats, type EditorStats } from "../lib/stats";
import { PerformanceOverview } from "./performance-overview";

function EditorCard({ stats }: { stats: EditorStats }) {
  const rows: [string, string | number][] = [
    ["Assigned", stats.assigned],
    ["Approved", stats.approved],
    ["Avg rating", formatScore(stats.avgRating)],
    ["Avg revisions", formatScore(stats.avgRevisions)],
  ];
  return (
    <article className="relative space-y-3 rounded-xl border bg-card p-4 shadow-xs/5 transition-colors hover:border-ring/60">
      <div className="flex items-center gap-3">
        <UserAvatar className="size-10" name={stats.editor.name} />
        <div className="min-w-0">
          <h3 className="truncate font-medium">
            <Link className="after:absolute after:inset-0 after:rounded-xl" href={`/editors/${stats.editor.id}`}>{stats.editor.name}</Link>
          </h3>
          <p className="truncate text-muted-foreground text-xs">{stats.editor.title} · {stats.editor.email}</p>
        </div>
      </div>
      <dl className="grid grid-cols-4 gap-2 text-center">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dd className="font-semibold tabular-nums">{value}</dd>
            <dt className="text-muted-foreground text-xs">{label}</dt>
          </div>
        ))}
      </dl>
    </article>
  );
}

function Directory() {
  const { users, videos } = useStudio();
  const stats = activeEditors(users).map((e) => editorStats(e, videos));

  return (
    <>
      <PageHeader description="Performance credit goes to each video's primary editor." title="Editors" />
      <Tabs defaultValue="directory">
        <TabsList>
          <TabsTab value="directory">Directory</TabsTab>
          <TabsTab value="performance">Performance</TabsTab>
        </TabsList>
        <TabsPanel className="space-y-4 pt-2" value="directory">
          {stats.length === 0 ? (
            <EmptyState title="No approved editors yet" />
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {stats.map((s) => <EditorCard key={s.editor.id} stats={s} />)}
              </div>
              <div className="rounded-xl border p-4">
                <h2 className="mb-3 font-medium text-sm">Average rating, all time</h2>
                <BarList format={(v) => v.toFixed(1)} max={10} rows={stats.map((s) => ({ id: s.editor.id, label: s.editor.name, value: s.avgRating }))} />
              </div>
            </>
          )}
        </TabsPanel>
        <TabsPanel className="space-y-4 pt-2" value="performance">
          <PerformanceOverview />
        </TabsPanel>
      </Tabs>
    </>
  );
}

export const EditorDirectory = () => (
  <RequirePermission permission="editors:viewAll">
    <Directory />
  </RequirePermission>
);
