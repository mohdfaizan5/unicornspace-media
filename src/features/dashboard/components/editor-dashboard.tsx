"use client";

import Link from "next/link";
import { TrophyIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { activeEditors, editorStats, rankEditors } from "@/features/editors/lib/stats";
import { comparisonMessages } from "@/features/leaderboard/lib/messages";
import { EmptyState, PageHeader, StatCard, StatGrid } from "@/features/studio/components/ui-bits";
import { formatScore } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import { VideoCard } from "@/features/videos/components/video-card";
import { isAssigned } from "@/features/videos/lib/selectors";

export function EditorDashboard() {
  const user = useCurrentUser();
  const { videos, users } = useStudio();
  const mine = videos.filter((v) => isAssigned(v, user.id));
  const stats = editorStats(user, videos);
  const messages = comparisonMessages(rankEditors(activeEditors(users).map((e) => editorStats(e, videos))), user.id);

  const tabs = [
    { value: "todo", label: "To do", videos: mine.filter((v) => ["idea", "scripting", "editing", "revisions"].includes(v.status)) },
    { value: "review", label: "In review", videos: mine.filter((v) => v.status === "in_review") },
    { value: "done", label: "Approved", videos: mine.filter((v) => v.status === "approved") },
  ];

  return (
    <>
      <PageHeader description="Your assigned videos. Revisions come first." title={`Hi ${user.name.split(" ")[0]}`} />
      <StatGrid>
        <StatCard label="In progress" value={stats.inProgress} />
        <StatCard label="Awaiting revisions" value={stats.awaitingRevisions} />
        <StatCard label="Approved" value={stats.approved} />
        <StatCard hint={`${formatScore(stats.avgRevisions)} revisions per video`} label="Average rating" value={formatScore(stats.avgRating)} />
      </StatGrid>

      {messages.length > 0 && (
        <Alert variant="info">
          <TrophyIcon />
          <AlertTitle>Where you stand</AlertTitle>
          <AlertDescription>
            <ul>{messages.map((m) => <li key={m}>{m}</li>)}</ul>
            <Button className="w-fit px-0" render={<Link href="/leaderboard" />} variant="link">Open leaderboard</Button>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="todo">
        <TabsList>
          {tabs.map((t) => (
            <TabsTab key={t.value} value={t.value}>
              {t.label} <span className="text-muted-foreground tabular-nums">{t.videos.length}</span>
            </TabsTab>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsPanel key={t.value} value={t.value}>
            {t.videos.length ? (
              <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-3">
                {[...t.videos]
                  .sort((a, b) => Number(b.status === "revisions") - Number(a.status === "revisions") || a.deadline.localeCompare(b.deadline))
                  .map((v) => <VideoCard key={v.id} video={v} />)}
              </div>
            ) : (
              <EmptyState title="Nothing here" />
            )}
          </TabsPanel>
        ))}
      </Tabs>
    </>
  );
}
