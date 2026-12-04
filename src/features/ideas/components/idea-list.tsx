"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquareIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { EmptyState, PageHeader } from "@/features/studio/components/ui-bits";
import { formatDay } from "@/features/studio/lib/format";
import { useStudio, useUserMap } from "@/features/studio/lib/store";
import { IDEA_STATUSES, type IdeaStatus } from "@/features/studio/lib/types";
import { IDEA_LABEL, IdeaStatusPill } from "./idea-status";

type Filter = IdeaStatus | "all";

function List() {
  const { ideas } = useStudio();
  const users = useUserMap();
  const [filter, setFilter] = useState<Filter>("all");
  const shown = ideas.filter((i) => filter === "all" || i.status === filter);

  return (
    <>
      <PageHeader description="Discuss video ideas before they become projects." title="Ideas">
        <Button render={<Link href="/ideas/new" />}>
          <PlusIcon aria-hidden /> New idea
        </Button>
      </PageHeader>
      <div className="overflow-x-auto">
        <ToggleGroup aria-label="Filter by status" onValueChange={(v) => v[0] && setFilter(v[0] as Filter)} size="sm" value={[filter]} variant="outline">
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          {IDEA_STATUSES.map((s) => <ToggleGroupItem key={s} value={s}>{IDEA_LABEL[s]}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      {shown.length === 0 ? (
        <EmptyState title="No ideas here" />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {shown.map((idea) => (
            <li className="relative space-y-2 rounded-xl border bg-card p-4 shadow-xs/5 transition-colors hover:border-ring/60" key={idea.id}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-medium">
                  <Link className="after:absolute after:inset-0 after:rounded-xl" href={`/ideas/${idea.id}`}>{idea.title}</Link>
                </h2>
                <IdeaStatusPill status={idea.status} />
              </div>
              <p className="line-clamp-2 text-muted-foreground text-sm">{idea.description}</p>
              <p className="flex items-center gap-3 text-muted-foreground text-xs">
                <span>{users.get(idea.createdBy)?.name ?? "Unknown"} · {formatDay(idea.createdAt)}</span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquareIcon aria-hidden className="size-3" /> {idea.comments.length}
                  <span className="sr-only">comments</span>
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export const IdeaList = () => (
  <RequirePermission permission="ideas:manage">
    <List />
  </RequirePermission>
);
