"use client";

import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/ui/accordion";
import { LinkList } from "@/features/studio/components/link-list-input";
import { EmptyState, KpiName, Pill } from "@/features/studio/components/ui-bits";
import { formatDateTime, formatScore } from "@/features/studio/lib/format";
import { useUserMap } from "@/features/studio/lib/store";
import type { Video } from "@/features/studio/lib/types";
import { roundRating } from "@/features/videos/lib/selectors";

/** Every submission and review round, newest first. Nothing is ever overwritten. */
export function RoundHistory({ video }: { video: Video }) {
  const users = useUserMap();
  if (!video.submissions.length) return <EmptyState description="Rounds appear after the first submission." title="No submissions yet" />;
  const rounds = [...video.submissions].reverse();

  return (
    <Accordion className="w-full" defaultValue={[rounds[0].id]}>
      {rounds.map((sub) => {
        const review = video.reviews.find((r) => r.submissionId === sub.id);
        const score = review ? roundRating(review.ratings) : null;
        return (
          <AccordionItem key={sub.id} value={sub.id}>
            <AccordionTrigger>
              <span className="flex flex-wrap items-center gap-2">
                Round {sub.round}
                {!review && <Pill tone="warning">Awaiting review</Pill>}
                {review && (
                  <Pill tone={review.decision === "approved" ? "success" : "danger"}>
                    {review.decision === "approved" ? "Approved" : "Revisions requested"}
                  </Pill>
                )}
                {score !== null && <span className="text-muted-foreground text-xs">★ {formatScore(score)}</span>}
              </span>
            </AccordionTrigger>
            <AccordionPanel>
              <div className="space-y-4 text-foreground">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs">
                    Submitted by {users.get(sub.submittedBy)?.name ?? "Unknown"} · {formatDateTime(sub.submittedAt)}
                  </p>
                  <LinkList links={[sub.link]} />
                  {!sub.linkRecognised && <Pill tone="warning">Not a Drive or YouTube link</Pill>}
                  {sub.notes && <p className="text-sm">{sub.notes}</p>}
                </div>
                {review && (
                  <div className="space-y-3 border-t pt-3">
                    <p className="text-muted-foreground text-xs">
                      Reviewed by {users.get(review.reviewerId)?.name ?? "Unknown"} · {formatDateTime(review.createdAt)}
                    </p>
                    <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                      {video.kpis.map((kpi) => (
                        <li className="flex items-center justify-between gap-3" key={kpi.id}>
                          <span className="flex items-center gap-2">
                            <KpiName important={kpi.important} name={kpi.name} />
                            {review.improveKpiIds.includes(kpi.id) && <Pill tone="danger">Improve</Pill>}
                          </span>
                          <span className="tabular-nums">{review.ratings.find((r) => r.kpiId === kpi.id)?.score ?? "—"}/10</span>
                        </li>
                      ))}
                    </ul>
                    {review.feedback && <p className="text-sm">{review.feedback}</p>}
                    {review.comments.length > 0 && (
                      <ul className="space-y-1 text-sm">
                        {review.comments.map((c) => (
                          <li className="flex gap-2" key={c.id}>
                            <span className="font-mono text-muted-foreground tabular-nums">{c.timestamp}</span>
                            <span>{c.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {review.revisionChecklist.length > 0 && (
                      <ul className="space-y-1 text-sm">
                        {review.revisionChecklist.map((i) => (
                          <li key={i.id}>
                            <span aria-hidden>{i.done ? "☑" : "☐"}</span> {i.title}
                            <span className="sr-only">{i.done ? " (done)" : " (open)"}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </AccordionPanel>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
