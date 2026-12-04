"use client";

import Link from "next/link";
import { AlarmClockIcon, CalendarIcon, TimerIcon } from "lucide-react";
import type * as React from "react";
import { Pill, UserAvatar, type Tone } from "@/features/studio/components/ui-bits";
import { formatDay, formatEstimate, formatScore } from "@/features/studio/lib/format";
import { useUserMap } from "@/features/studio/lib/store";
import type { Video, VideoStatus } from "@/features/studio/lib/types";
import { isOverdue, STATUS_LABEL, videoRating } from "../lib/selectors";

const STATUS_TONE: Record<VideoStatus, Tone> = {
  idea: "neutral",
  scripting: "neutral",
  editing: "info",
  in_review: "warning",
  revisions: "danger",
  approved: "success",
};

export const StatusPill = ({ status }: { status: VideoStatus }) => (
  <Pill tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Pill>
);

export const OverduePill = () => (
  <Pill tone="danger">
    <AlarmClockIcon aria-hidden className="size-3" /> Overdue
  </Pill>
);

export const RatingPill = ({ score }: { score: number }) => <Pill tone="success">★ {formatScore(score)}</Pill>;

export function VideoCard({ video, href, action }: { video: Video; href?: string; action?: React.ReactNode }) {
  const users = useUserMap();
  const editor = users.get(video.primaryEditorId)?.name ?? "Unassigned";
  const rating = videoRating(video);
  return (
    <article className="group relative space-y-2.5 rounded-xl border bg-card p-3 shadow-xs/5 transition-colors hover:border-ring/60">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-pretty font-medium text-sm leading-snug">
          <Link className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring" href={href ?? `/videos/${video.id}`}>
            {video.title}
          </Link>
        </h3>
        {action && <div className="relative z-10 -me-1 -mt-1">{action}</div>}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <StatusPill status={video.status} />
        {isOverdue(video) && <OverduePill />}
        {rating !== null && <RatingPill score={rating} />}
      </div>
      <div className="flex items-center gap-2 text-muted-foreground text-xs">
        <UserAvatar className="size-5" name={editor} />
        <span className="truncate">
          {editor}
          {video.additionalEditorIds.length > 0 && ` +${video.additionalEditorIds.length}`}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground text-xs">
        <span className="inline-flex items-center gap-1">
          <TimerIcon aria-hidden className="size-3" />
          <span className="sr-only">Estimate</span>
          {formatEstimate(video.estimateMinutes)}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarIcon aria-hidden className="size-3" />
          <span className="sr-only">Deadline</span>
          {formatDay(video.deadline)}
        </span>
      </div>
    </article>
  );
}
