"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { EyeIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogPanel, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { can } from "@/features/auth/lib/permissions";
import { Pill, Section, SimpleSelect } from "@/features/studio/components/ui-bits";
import { formatDateTime } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio, useUserMap } from "@/features/studio/lib/store";
import type { Video, VideoStyle } from "@/features/studio/lib/types";
import { attachStyle, detachStyle, markStyleOpened } from "../lib/actions";
import { FORMAT_LABEL } from "../lib/selectors";
import { ReferenceCard, ReferenceGrid, ReferenceMedia } from "./reference-board";
import { StyleGuide } from "./style-guide";

function BriefStyle({ video, snapshot, manages }: { video: Video; snapshot: VideoStyle; manages: boolean }) {
  const user = useCurrentUser();
  const users = useUserMap();
  const { styles } = useStudio();
  const [open, setOpen] = useState(false);
  const popup = useRef<HTMLDivElement>(null);
  const mine = snapshot.openedBy.some((o) => o.userId === user.id);
  const assigned = video.primaryEditorId === user.id || video.additionalEditorIds.includes(user.id);

  return (
    <li className="space-y-2 rounded-xl border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium text-sm">{snapshot.name}</p>
          <p className="text-muted-foreground text-xs">
            {FORMAT_LABEL[snapshot.format]} · {snapshot.references.length} {snapshot.partial ? "chosen " : ""}
            {snapshot.references.length === 1 ? "reference" : "references"}
          </p>
        </div>
        {assigned && <Pill tone={mine ? "success" : "warning"}>{mine ? "Opened" : "Not opened"}</Pill>}
      </div>
      {snapshot.references.length > 0 && (
        <div aria-hidden className="grid h-16 grid-cols-3 gap-1">
          {snapshot.references.slice(0, 3).map((r) => (
            <ReferenceMedia className="h-16 rounded-md [&>img]:h-full" key={r.id} reference={r} />
          ))}
        </div>
      )}
      {manages && (
        <p className="text-muted-foreground text-xs">
          {snapshot.openedBy.length
            ? `Opened by ${snapshot.openedBy.map((o) => `${users.get(o.userId)?.name ?? "Unknown"} (${formatDateTime(o.at)})`).join(", ")}`
            : "No assigned editor has opened this yet."}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Dialog
          onOpenChange={(next) => {
            setOpen(next);
            if (next) markStyleOpened(video.id, snapshot.id);
          }}
          open={open}
        >
          <DialogTrigger render={<Button size="xs" variant="outline" />}>
            <EyeIcon aria-hidden /> Open style
          </DialogTrigger>
          {/* Focus the dialog itself, or it scrolls past the guide to the first image. */}
          <DialogPopup className="max-w-3xl" initialFocus={popup} ref={popup}>
            <DialogHeader>
              <DialogTitle>{snapshot.name}</DialogTitle>
              <DialogDescription>{snapshot.summary}</DialogDescription>
            </DialogHeader>
            <DialogPanel className="space-y-4">
              <StyleGuide avoidList={snapshot.avoidList} doList={snapshot.doList} guide={snapshot.guide} />
              {snapshot.references.length > 0 && (
                <ReferenceGrid className="xl:columns-2">
                  {snapshot.references.map((r) => (
                    <ReferenceCard key={r.id} reference={r} />
                  ))}
                </ReferenceGrid>
              )}
              {styles.some((s) => s.id === snapshot.styleId) && (
                <p className="text-muted-foreground text-xs">
                  This is the copy taken for this video.{" "}
                  <Link className="underline underline-offset-4" href={`/styles/${snapshot.styleId}`}>See the current library page</Link>
                </p>
              )}
            </DialogPanel>
          </DialogPopup>
        </Dialog>
        {manages && video.status !== "approved" && (
          <Button onClick={() => detachStyle(video.id, snapshot.id)} size="xs" variant="ghost">
            <XIcon aria-hidden /> Remove
          </Button>
        )}
      </div>
    </li>
  );
}

export function VideoStyles({ video }: { video: Video }) {
  const user = useCurrentUser();
  const { styles } = useStudio();
  const manages = can(user, "projects:manage");
  const available = styles.filter((s) => !video.styles.some((v) => v.styleId === s.id));

  return (
    <Section title="Style references">
      <div className="space-y-3">
        {video.styles.length ? (
          <ul className="space-y-3">
            {video.styles.map((s) => (
              <BriefStyle key={s.id} manages={manages} snapshot={s} video={video} />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">No style attached to this brief.</p>
        )}
        {manages && video.status !== "approved" && available.length > 0 && (
          <SimpleSelect
            className="w-full"
            label="Attach a style"
            onChange={(styleId) => attachStyle(video.id, { styleId, referenceIds: null })}
            options={available.map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Attach a style"
            value={null}
          />
        )}
      </div>
    </Section>
  );
}
