"use client";

import Link from "next/link";
import { ClipboardCheckIcon, HourglassIcon, PartyPopperIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { can, canSubmit, canWorkOn } from "@/features/auth/lib/permissions";
import { RoundHistory } from "@/features/reviews/components/round-history";
import { NoAccess } from "@/features/studio/components/studio-gate";
import { PageHeader, Pill, Section } from "@/features/studio/components/ui-bits";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import type { Video } from "@/features/studio/lib/types";
import { cn } from "@/lib/utils";
import { toggleChecklistItem, toggleRevisionItem } from "../lib/actions";
import { isOverdue, openRevisionItems } from "../lib/selectors";
import { ChecklistView } from "./checklist-view";
import { AssignmentDialog, ChecklistDialog } from "./edit-dialogs";
import { HistoryTimeline } from "./history-timeline";
import { SubmissionPanel } from "./submission-panel";
import { OverduePill, StatusPill } from "./video-card";
import { VideoSummary } from "./video-summary";

function RevisionRequest({ video, editable }: { video: Video; editable: boolean }) {
  const review = video.reviews.at(-1)!;
  const improve = video.kpis.filter((k) => review.improveKpiIds.includes(k.id));
  return (
    <Section description={review.feedback || undefined} title={`Revisions requested · round ${review.round}`}>
      <div className="space-y-4">
        {improve.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5 text-sm">
            Improve: {improve.map((k) => <Pill key={k.id} tone="danger">{k.name}</Pill>)}
          </p>
        )}
        {review.comments.length > 0 && (
          <ul className="space-y-1 text-sm">
            {review.comments.map((c) => (
              <li className="flex gap-2" key={c.id}>
                <span className="font-mono text-muted-foreground tabular-nums">{c.timestamp}</span>
                {c.text}
              </li>
            ))}
          </ul>
        )}
        <ul className="space-y-2">
          {openRevisionItems(video).map((item) => (
            <li key={item.id}>
              <Label className="items-start font-normal">
                <Checkbox checked={item.done} disabled={!editable} onCheckedChange={(done) => toggleRevisionItem(video.id, item.id, done)} />
                <span className={cn(item.done && "text-muted-foreground line-through")}>{item.title}</span>
              </Label>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function VideoDetail({ videoId }: { videoId: string }) {
  const user = useCurrentUser();
  const { videos } = useStudio();
  const video = videos.find((v) => v.id === videoId);

  if (!video) return <NoAccess description="It may have been removed, or the demo data was reset." title="Video not found" />;
  const manages = can(user, "projects:manage");
  const works = canWorkOn(user, video);
  if (!manages && !works) return <NoAccess title="This video isn't assigned to you" />;

  const editable = (works || manages) && video.status !== "in_review" && video.status !== "approved";

  return (
    <>
      <PageHeader back={{ href: "/videos", label: "Videos" }} description={video.description} title={video.title}>
        <StatusPill status={video.status} />
        {isOverdue(video) && <OverduePill />}
        {manages && video.status !== "approved" && (
          <>
            <AssignmentDialog video={video} />
            <ChecklistDialog video={video} />
          </>
        )}
        {can(user, "reviews:manage") && video.status === "in_review" && (
          <Button render={<Link href={`/reviews/${video.id}`} />}>
            <ClipboardCheckIcon aria-hidden /> Review
          </Button>
        )}
      </PageHeader>

      {video.status === "in_review" && (
        <Alert variant="warning">
          <HourglassIcon />
          <AlertTitle>In review</AlertTitle>
          <AlertDescription>The checklist is locked until the reviewer responds.</AlertDescription>
        </Alert>
      )}
      {video.status === "approved" && (
        <Alert variant="success">
          <PartyPopperIcon />
          <AlertTitle>Approved</AlertTitle>
          <AlertDescription>This project is complete.</AlertDescription>
        </Alert>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Tabs className="min-w-0" defaultValue="work">
          <TabsList>
            <TabsTab value="work">Checklist</TabsTab>
            <TabsTab value="rounds">Rounds ({video.submissions.length})</TabsTab>
            <TabsTab value="history">Activity</TabsTab>
          </TabsList>
          <TabsPanel className="space-y-4 pt-2" value="work">
            {video.status === "revisions" && <RevisionRequest editable={works} video={video} />}
            <Section description="Every required item must be done before submitting." title="SOP checklist">
              <ChecklistView disabled={!editable} nodes={video.checklist} onToggle={(id, done) => toggleChecklistItem(video.id, id, done)} />
            </Section>
            {canSubmit(user, video) && <SubmissionPanel key={video.submissions.length} video={video} />}
            {works && !canSubmit(user, video) && video.primaryEditorId !== user.id && (
              <p className="text-muted-foreground text-sm">Only the primary editor can submit this video.</p>
            )}
          </TabsPanel>
          <TabsPanel className="pt-2" value="rounds">
            <Section title="Submission and review rounds">
              <RoundHistory video={video} />
            </Section>
          </TabsPanel>
          <TabsPanel className="pt-2" value="history">
            <Section title="Project history">
              <HistoryTimeline events={video.history} />
            </Section>
          </TabsPanel>
        </Tabs>
        <VideoSummary video={video} />
      </div>
    </>
  );
}
