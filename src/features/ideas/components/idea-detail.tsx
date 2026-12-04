"use client";

import Link from "next/link";
import { useState } from "react";
import { ClapperboardIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { can } from "@/features/auth/lib/permissions";
import { LinkList } from "@/features/studio/components/link-list-input";
import { NoAccess, RequirePermission } from "@/features/studio/components/studio-gate";
import { PageHeader, Section, SimpleSelect, UserAvatar } from "@/features/studio/components/ui-bits";
import { formatDateTime, formatDay } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio, useUserMap } from "@/features/studio/lib/store";
import { IDEA_STATUSES, type IdeaStatus } from "@/features/studio/lib/types";
import { addIdeaComment, setIdeaStatus } from "../lib/actions";
import { IDEA_LABEL, IdeaStatusPill } from "./idea-status";

type Manual = Exclude<IdeaStatus, "converted">;
const OPTIONS = IDEA_STATUSES.filter((s): s is Manual => s !== "converted").map((value) => ({ value, label: IDEA_LABEL[value] }));

function Detail({ ideaId }: { ideaId: string }) {
  const user = useCurrentUser();
  const { ideas } = useStudio();
  const users = useUserMap();
  const [body, setBody] = useState("");
  const idea = ideas.find((i) => i.id === ideaId);
  if (!idea) return <NoAccess description="It may have been removed, or the demo data was reset." title="Idea not found" />;

  return (
    <>
      <PageHeader
        back={{ href: "/ideas", label: "Ideas" }}
        description={`Created by ${users.get(idea.createdBy)?.name ?? "Unknown"} · ${formatDay(idea.createdAt)}`}
        title={idea.title}
      >
        {idea.status === "converted" ? (
          <>
            <IdeaStatusPill status={idea.status} />
            <Button render={<Link href={`/videos/${idea.videoId}`} />} variant="outline">Open video</Button>
          </>
        ) : (
          <>
            <SimpleSelect className="w-40" label="Idea status" onChange={(s) => setIdeaStatus(idea.id, s)} options={OPTIONS} value={idea.status} />
            {idea.status === "approved" && can(user, "projects:manage") && (
              <Button render={<Link href={`/videos/new?ideaId=${idea.id}`} />}>
                <ClapperboardIcon aria-hidden /> Convert to video
              </Button>
            )}
          </>
        )}
      </PageHeader>
      <Section title="Description">
        <p className="whitespace-pre-wrap text-sm">{idea.description || "No description yet."}</p>
      </Section>
      <Section title="References">
        <LinkList links={idea.referenceLinks} />
      </Section>
      <Section title={`Discussion (${idea.comments.length})`}>
        <div className="space-y-4">
          <ul className="space-y-3">
            {idea.comments.map((c) => {
              const author = users.get(c.authorId)?.name ?? "Unknown";
              return (
                <li className="flex gap-3" key={c.id}>
                  <UserAvatar name={author} />
                  <div className="min-w-0">
                    <p className="text-muted-foreground text-xs">{author} · {formatDateTime(c.createdAt)}</p>
                    <p className="whitespace-pre-wrap text-sm">{c.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!body.trim()) return;
              addIdeaComment(idea.id, body);
              setBody("");
            }}
          >
            <Textarea aria-label="Add a comment" onChange={(e) => setBody(e.target.value)} placeholder="Add to the discussion" value={body} />
            <div className="flex justify-end">
              <Button disabled={!body.trim()} type="submit">Comment</Button>
            </div>
          </form>
        </div>
      </Section>
    </>
  );
}

export const IdeaDetail = ({ ideaId }: { ideaId: string }) => (
  <RequirePermission permission="ideas:manage">
    <Detail ideaId={ideaId} />
  </RequirePermission>
);
