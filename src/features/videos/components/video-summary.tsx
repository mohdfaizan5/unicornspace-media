"use client";

import { LinkList } from "@/features/studio/components/link-list-input";
import { VideoStyles } from "@/features/styles/components/video-styles";
import { KpiName, Pill, Section } from "@/features/studio/components/ui-bits";
import { formatDateTime, formatEstimate, formatScore } from "@/features/studio/lib/format";
import { useUserMap } from "@/features/studio/lib/store";
import type { Video } from "@/features/studio/lib/types";
import { revisionCount, videoRating } from "../lib/selectors";

export function VideoSummary({ video }: { video: Video }) {
  const users = useUserMap();
  const name = (id: string) => users.get(id)?.name ?? "Unknown";
  const rows: [string, string][] = [
    ["Primary editor", name(video.primaryEditorId)],
    ["Also editing", video.additionalEditorIds.map(name).join(", ") || "—"],
    ["Estimate", formatEstimate(video.estimateMinutes)],
    ["Deadline", formatDateTime(video.deadline)],
    ["Revision iterations", String(revisionCount(video))],
    ["Overall rating", formatScore(videoRating(video))],
    ["Checklist source", video.sopName],
  ];

  return (
    <div className="space-y-4">
      <VideoStyles video={video} />
      <Section title="Details">
        <dl className="space-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div className="flex justify-between gap-4" key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-end">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section description="* marks important KPIs" title="KPIs">
        <ul className="flex flex-wrap gap-1.5">
          {video.kpis.map((k) => (
            <li key={k.id}>
              <Pill><KpiName important={k.important} name={k.name} /></Pill>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="References">
        <LinkList links={video.referenceLinks} />
      </Section>
    </div>
  );
}
