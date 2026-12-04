"use client";

import Link from "next/link";
import { InfoIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { NoAccess, RequirePermission } from "@/features/studio/components/studio-gate";
import { LinkList } from "@/features/studio/components/link-list-input";
import { PageHeader, Section } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import { StatusPill } from "@/features/videos/components/video-card";
import { VideoSummary } from "@/features/videos/components/video-summary";
import { ReviewForm } from "./review-form";
import { RoundHistory } from "./round-history";

function Workspace({ videoId }: { videoId: string }) {
  const { videos } = useStudio();
  const video = videos.find((v) => v.id === videoId);
  if (!video) return <NoAccess description="It may have been removed, or the demo data was reset." title="Video not found" />;
  const submission = video.submissions.at(-1);

  return (
    <>
      <PageHeader back={{ href: "/reviews", label: "Review queue" }} title={video.title}>
        <StatusPill status={video.status} />
        <Button render={<Link href={`/videos/${video.id}`} />} variant="outline">Project page</Button>
      </PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          {video.status === "in_review" && submission ? (
            <>
              <Section description={submission.notes || "No notes from the editor."} title={`Round ${submission.round} submission`}>
                <LinkList links={[submission.link]} />
              </Section>
              <ReviewForm key={submission.id} video={video} />
            </>
          ) : (
            <Alert variant="info">
              <InfoIcon />
              <AlertTitle>Nothing to review right now</AlertTitle>
              <AlertDescription>This video isn&apos;t awaiting review. Past rounds are below.</AlertDescription>
            </Alert>
          )}
          <Section title="All rounds">
            <RoundHistory video={video} />
          </Section>
        </div>
        <VideoSummary video={video} />
      </div>
    </>
  );
}

export const ReviewWorkspace = ({ videoId }: { videoId: string }) => (
  <RequirePermission permission="reviews:manage">
    <Workspace videoId={videoId} />
  </RequirePermission>
);
