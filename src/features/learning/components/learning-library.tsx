"use client";

import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Frame, FramePanel } from "@/components/ui/frame";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { TagFilter } from "@/features/studio/components/tag-input";
import { EmptyState, PageHeader, Pill } from "@/features/studio/components/ui-bits";
import { formatDay } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio, useUserMap } from "@/features/studio/lib/store";
import type { LearningDoc } from "@/features/studio/lib/types";
import { canCreate } from "../lib/actions";

function DocList({ docs, empty }: { docs: LearningDoc[]; empty: string }) {
  const users = useUserMap();
  if (!docs.length) return <EmptyState title={empty} />;
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {docs.map((doc) => (
        <li key={doc.id}>
          <Link className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring" href={`/learning/${doc.id}`}>
            <Frame className="h-full">
              <FramePanel className="h-full space-y-2">
                <h2 className="font-semibold">{doc.title}</h2>
                {doc.summary && <p className="text-muted-foreground text-sm">{doc.summary}</p>}
                {doc.tags.length > 0 && (
                  <p className="flex flex-wrap gap-1">
                    {doc.tags.map((t) => (
                      <Pill key={t}>{t}</Pill>
                    ))}
                  </p>
                )}
                <p className="text-muted-foreground text-xs">
                  {doc.kind === "lesson" && `${doc.steps.length} steps · `}
                  {users.get(doc.createdBy)?.name ?? "Unknown"} · updated {formatDay(doc.updatedAt)}
                </p>
              </FramePanel>
            </Frame>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LearningLibrary() {
  const user = useCurrentUser();
  const { docs } = useStudio();
  const [query, setQuery] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const needle = query.trim().toLowerCase();
  const shown = docs.filter(
    (d) => (!needle || [d.title, d.summary, ...d.tags].join(" ").toLowerCase().includes(needle)) && tags.every((t) => d.tags.includes(t)),
  );
  const lessons = shown.filter((d) => d.kind === "lesson");
  const notes = shown.filter((d) => d.kind === "note");
  const usedTags = [...new Set(docs.flatMap((d) => d.tags))].sort();

  return (
    <>
      <PageHeader description="Lesson plans and notes the team can link together." title="Learning">
        <Button render={<Link href="/learning/new" />} variant={canCreate(user, "lesson") ? "outline" : "default"}>
          <PlusIcon aria-hidden /> New note
        </Button>
        {canCreate(user, "lesson") && (
          <Button render={<Link href="/learning/new?kind=lesson" />}>
            <PlusIcon aria-hidden /> New lesson plan
          </Button>
        )}
      </PageHeader>
      <Input aria-label="Search learning" className="max-w-xs" onChange={(e) => setQuery(e.target.value)} placeholder="Search lessons and notes" type="search" value={query} />
      <TagFilter onChange={setTags} tags={usedTags} value={tags} />
      <Tabs defaultValue="lessons">
        <TabsList>
          <TabsTab value="lessons">Lesson plans ({lessons.length})</TabsTab>
          <TabsTab value="notes">Notes ({notes.length})</TabsTab>
        </TabsList>
        <TabsPanel className="pt-3" value="lessons">
          <DocList docs={lessons} empty="No lesson plans found" />
        </TabsPanel>
        <TabsPanel className="pt-3" value="notes">
          <DocList docs={notes} empty="No notes found" />
        </TabsPanel>
      </Tabs>
    </>
  );
}
