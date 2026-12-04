"use client";

import { TrophyIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useRangeFilter } from "@/features/editors/components/range-filter";
import { activeEditors, editorStats, rankEditors } from "@/features/editors/lib/stats";
import { EmptyState, PageHeader, Pill, Section, UserAvatar } from "@/features/studio/components/ui-bits";
import { formatScore } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import { cn } from "@/lib/utils";
import { comparisonMessages } from "../lib/messages";

export function LeaderboardView() {
  const user = useCurrentUser();
  const { users, videos } = useStudio();
  const { range, label, control } = useRangeFilter("all");
  const ranked = rankEditors(activeEditors(users).map((e) => editorStats(e, videos, range)));
  const messages = comparisonMessages(ranked, user.id, label);
  const isTop = ranked[0]?.editor.id === user.id && ranked[0].approved > 0;

  return (
    <>
      <PageHeader description="Ranked by average rating, then approved videos, then fewer revisions." title="Leaderboard" />
      {control}
      {messages.length > 0 ? (
        <Alert variant={isTop ? "success" : "info"}>
          <TrophyIcon />
          <AlertTitle>{isTop ? "Top of the board" : "How you compare"}</AlertTitle>
          <AlertDescription>
            <ul>{messages.map((m) => <li key={m}>{m}</li>)}</ul>
          </AlertDescription>
        </Alert>
      ) : (
        ranked[0]?.approved > 0 && (
          <Alert variant="success">
            <TrophyIcon />
            <AlertTitle>{ranked[0].editor.name} leads {label}</AlertTitle>
            <AlertDescription>Great work. Worth a shout-out to the team.</AlertDescription>
          </Alert>
        )
      )}
      <Section title="Rankings">
        {ranked.length === 0 ? (
          <EmptyState title="No editors yet" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rank</TableHead>
                <TableHead>Editor</TableHead>
                <TableHead className="text-end">Avg rating</TableHead>
                <TableHead className="text-end">Approved</TableHead>
                <TableHead className="text-end">Avg revisions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ranked.map((s, i) => (
                <TableRow className={cn(s.editor.id === user.id && "font-medium")} key={s.editor.id}>
                  <TableCell className="tabular-nums">{i === 0 && s.approved > 0 ? "🏆" : i + 1}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <UserAvatar className="size-6" name={s.editor.name} />
                      {s.editor.name}
                      {s.editor.id === user.id && <Pill tone="info">You</Pill>}
                    </span>
                  </TableCell>
                  <TableCell className="text-end tabular-nums">{formatScore(s.avgRating)}</TableCell>
                  <TableCell className="text-end tabular-nums">{s.approved}</TableCell>
                  <TableCell className="text-end tabular-nums">{formatScore(s.avgRevisions)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </>
  );
}
