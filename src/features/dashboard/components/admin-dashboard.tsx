"use client";

import Link from "next/link";
import { PlusIcon, UserCheckIcon } from "lucide-react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { can } from "@/features/auth/lib/permissions";
import { activeEditors, editorStats, presetRange, rankEditors, summarise } from "@/features/editors/lib/stats";
import { BarList, EmptyState, PageHeader, Section, StatCard, StatGrid } from "@/features/studio/components/ui-bits";
import { formatScore } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import type { Video } from "@/features/studio/lib/types";
import { VideoCard } from "@/features/videos/components/video-card";
import { isOverdue } from "@/features/videos/lib/selectors";

function CardList({ videos, empty, base = "/videos" }: { videos: Video[]; empty: string; base?: string }) {
  if (!videos.length) return <EmptyState title={empty} />;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {videos.map((v) => <VideoCard href={`${base}/${v.id}`} key={v.id} video={v} />)}
    </div>
  );
}

export function AdminDashboard() {
  const user = useCurrentUser();
  const { videos, users } = useStudio();
  const pending = users.filter((u) => u.status === "pending").length;
  const queue = videos.filter((v) => v.status === "in_review");
  const overdue = videos.filter((v) => isOverdue(v));
  const month = presetRange("month");
  const stats = rankEditors(activeEditors(users).map((e) => editorStats(e, videos, month)));
  const completed = stats.flatMap((s) => s.videos);
  const team = summarise(completed);

  return (
    <>
      <PageHeader description="What needs attention across the studio." title={`Welcome back, ${user.name.split(" ")[0]}`}>
        <Button render={<Link href="/videos/new" />}>
          <PlusIcon aria-hidden /> New video
        </Button>
      </PageHeader>

      {can(user, "team:manage") && pending > 0 && (
        <Alert variant="info">
          <UserCheckIcon />
          <AlertTitle>{pending} account{pending === 1 ? "" : "s"} waiting for approval</AlertTitle>
          <AlertDescription>New editors can&apos;t get in until you approve them.</AlertDescription>
          <AlertAction>
            <Button render={<Link href="/team" />} size="sm" variant="outline">Review</Button>
          </AlertAction>
        </Alert>
      )}

      <StatGrid>
        <StatCard label="In production" value={videos.filter((v) => v.status !== "approved").length} />
        <StatCard label="Awaiting review" value={queue.length} />
        <StatCard label="Overdue" value={overdue.length} />
        <StatCard hint={`Avg rating ${formatScore(team.avgRating)}`} label="Completed this month" value={completed.length} />
      </StatGrid>

      <div className="grid gap-4 xl:grid-cols-2">
        <Section action={<Button render={<Link href="/reviews" />} size="sm" variant="ghost">All reviews</Button>} title="Review queue">
          <CardList base="/reviews" empty="No videos waiting for review" videos={queue} />
        </Section>
        <Section action={<Button render={<Link href="/videos" />} size="sm" variant="ghost">Board</Button>} title="Overdue">
          <CardList empty="Nothing is overdue" videos={overdue} />
        </Section>
      </div>

      <Section action={<Button render={<Link href="/editors" />} size="sm" variant="ghost">Performance</Button>} title="Completed this month by editor">
        <BarList rows={stats.map((s) => ({ id: s.editor.id, label: s.editor.name, value: s.approved }))} />
      </Section>
    </>
  );
}
