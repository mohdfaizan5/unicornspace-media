"use client";

import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { can, ROLE_LABEL } from "@/features/auth/lib/permissions";
import { NoAccess } from "@/features/studio/components/studio-gate";
import { EmptyState, PageHeader, Section, StatCard, StatGrid } from "@/features/studio/components/ui-bits";
import { formatDay, formatScore } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import { StatusPill } from "@/features/videos/components/video-card";
import { revisionCount, videoRating } from "@/features/videos/lib/selectors";
import { editorStats } from "../lib/stats";

export function EditorProfile({ editorId }: { editorId: string }) {
  const user = useCurrentUser();
  const { users, videos } = useStudio();
  const editor = users.find((u) => u.id === editorId && u.status === "approved");
  const seesAll = can(user, "editors:viewAll");

  if (!seesAll && editorId !== user.id) return <NoAccess title="You can only open your own profile" />;
  if (!editor) return <NoAccess description="That account doesn't exist or isn't approved." title="Editor not found" />;

  const stats = editorStats(editor, videos);
  const history = [...stats.videos].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <PageHeader
        back={seesAll ? { href: "/editors", label: "Editors" } : undefined}
        description={`${editor.title} · ${ROLE_LABEL[editor.role]} · ${editor.email} · joined ${formatDay(editor.joinedAt)}`}
        title={editor.name}
      />
      <StatGrid>
        <StatCard label="Total videos" value={stats.assigned} />
        <StatCard label="Approved" value={stats.approved} />
        <StatCard label="In progress" value={stats.inProgress} />
        <StatCard label="Awaiting revisions" value={stats.awaitingRevisions} />
        <StatCard label="Average rating" value={formatScore(stats.avgRating)} />
        <StatCard label="Revisions per video" value={formatScore(stats.avgRevisions)} />
      </StatGrid>
      <Section description="As primary editor" title="Video history">
        {history.length === 0 ? (
          <EmptyState title="No videos yet" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Video</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead className="text-end">Revisions</TableHead>
                <TableHead className="text-end">Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((v) => (
                <TableRow key={v.id}>
                  <TableCell>
                    <Link className="underline-offset-4 hover:underline" href={`/videos/${v.id}`}>{v.title}</Link>
                  </TableCell>
                  <TableCell><StatusPill status={v.status} /></TableCell>
                  <TableCell>{formatDay(v.deadline)}</TableCell>
                  <TableCell className="text-end tabular-nums">{revisionCount(v)}</TableCell>
                  <TableCell className="text-end tabular-nums">{formatScore(videoRating(v))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </>
  );
}
