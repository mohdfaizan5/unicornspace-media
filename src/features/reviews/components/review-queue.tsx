"use client";

import { RequirePermission } from "@/features/studio/components/studio-gate";
import { EmptyState, PageHeader } from "@/features/studio/components/ui-bits";
import { formatDateTime } from "@/features/studio/lib/format";
import { useStudio } from "@/features/studio/lib/store";
import { VideoCard } from "@/features/videos/components/video-card";

function Queue() {
  const { videos } = useStudio();
  const submittedAt = (i: (typeof videos)[number]) => i.submissions.at(-1)?.submittedAt ?? "";
  // Longest-waiting first.
  const queue = videos.filter((v) => v.status === "in_review").sort((a, b) => submittedAt(a).localeCompare(submittedAt(b)));

  return (
    <>
      <PageHeader description="Submitted videos waiting for a decision, oldest first." title="Review queue" />
      {queue.length === 0 ? (
        <EmptyState description="New submissions land here." title="All caught up" />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {queue.map((v) => (
            <li className="space-y-1.5" key={v.id}>
              <VideoCard href={`/reviews/${v.id}`} video={v} />
              <p className="px-1 text-muted-foreground text-xs">
                Round {v.submissions.length} · submitted {formatDateTime(submittedAt(v))}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export const ReviewQueue = () => (
  <RequirePermission permission="reviews:manage">
    <Queue />
  </RequirePermission>
);
