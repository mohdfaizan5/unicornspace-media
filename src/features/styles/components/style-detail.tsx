"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { can } from "@/features/auth/lib/permissions";
import { Backlinks } from "@/features/studio/components/backlinks";
import { NoAccess } from "@/features/studio/components/studio-gate";
import { PageHeader, Pill, Section } from "@/features/studio/components/ui-bits";
import { useCurrentUser, useStudio, useUserMap } from "@/features/studio/lib/store";
import { approveReference, deleteStyle, removeReference } from "../lib/actions";
import { approvedReferences, FORMAT_LABEL, suggestedReferences } from "../lib/selectors";
import { AddReferenceDialog } from "./add-reference-dialog";
import { ReferenceCard, ReferenceGrid } from "./reference-board";
import { StyleGuide } from "./style-guide";

export function StyleDetail({ styleId }: { styleId: string }) {
  const user = useCurrentUser();
  const users = useUserMap();
  const router = useRouter();
  const { styles, sops, videos } = useStudio();
  const style = styles.find((s) => s.id === styleId);
  if (!style) return <NoAccess description="It may have been deleted. Videos that used it keep their own copy." title="Style not found" />;

  const manages = can(user, "styles:manage");
  const references = approvedReferences(style);
  const suggestions = suggestedReferences(style).filter((r) => manages || r.addedBy === user.id);
  const sop = sops.find((s) => s.id === style.sopId);
  const usedIn = videos.filter(
    (v) => v.styles.some((s) => s.styleId === style.id) && (can(user, "projects:viewAll") || v.primaryEditorId === user.id || v.additionalEditorIds.includes(user.id)),
  );

  return (
    <>
      <PageHeader back={{ href: "/styles", label: "Style library" }} description={style.summary} title={style.name}>
        <Pill tone="info">{FORMAT_LABEL[style.format]}</Pill>
        {manages && (
          <>
            <Button render={<Link href={`/styles/${style.id}/edit`} />} size="sm" variant="outline">
              <PencilIcon aria-hidden /> Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger render={<Button size="sm" variant="ghost" />}>
                <Trash2Icon aria-hidden /> Delete
              </AlertDialogTrigger>
              <AlertDialogPopup>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “{style.name}”?</AlertDialogTitle>
                  <AlertDialogDescription>Videos that already use it keep their copy. This can&apos;t be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogClose render={<Button variant="ghost" />}>Cancel</AlertDialogClose>
                  <AlertDialogClose
                    render={
                      <Button
                        onClick={() => {
                          router.push("/styles");
                          deleteStyle(style.id);
                        }}
                        variant="destructive"
                      />
                    }
                  >
                    Delete
                  </AlertDialogClose>
                </AlertDialogFooter>
              </AlertDialogPopup>
            </AlertDialog>
          </>
        )}
      </PageHeader>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-4">
          <Section title="Guide">
            <StyleGuide avoidList={style.avoidList} doList={style.doList} guide={style.guide} />
          </Section>
          {suggestions.length > 0 && (
            <Section description={manages ? "Suggested by editors." : "Waiting for an admin or manager."} title={manages ? "To approve" : "Your suggestions"}>
              <ReferenceGrid>
                {suggestions.map((r) => (
                  <ReferenceCard context={<p className="text-xs">From {users.get(r.addedBy)?.name ?? "Unknown"}</p>} key={r.id} reference={r}>
                    {manages && (
                      <Button onClick={() => approveReference(style.id, r.id)} size="xs">
                        <CheckIcon aria-hidden /> Approve
                      </Button>
                    )}
                    <Button onClick={() => removeReference(style.id, r.id)} size="xs" variant="ghost">
                      {manages ? "Decline" : "Withdraw"}
                    </Button>
                  </ReferenceCard>
                ))}
              </ReferenceGrid>
            </Section>
          )}
          <Section action={<AddReferenceDialog styleId={style.id} suggesting={!manages} />} title={`References (${references.length})`}>
            {references.length ? (
              <ReferenceGrid>
                {references.map((r) => (
                  <ReferenceCard key={r.id} reference={r}>
                    {manages && (
                      <Button aria-label={`Remove ${r.title}`} onClick={() => removeReference(style.id, r.id)} size="xs" variant="ghost">
                        <Trash2Icon aria-hidden /> Remove
                      </Button>
                    )}
                  </ReferenceCard>
                ))}
              </ReferenceGrid>
            ) : (
              <p className="text-muted-foreground text-sm">No references yet.</p>
            )}
          </Section>
        </div>
        <div className="space-y-4">
          <Section title="Details">
            <div className="space-y-3 text-sm">
              <p className="flex flex-wrap gap-1">
                {style.tags.length ? style.tags.map((t) => <Pill key={t}>{t}</Pill>) : <span className="text-muted-foreground">No tags</span>}
              </p>
              <p>
                <span className="text-muted-foreground">Suggested checklist: </span>
                {sop ? sop.title : "None"}
              </p>
            </div>
          </Section>
          <Section title="Used in videos">
            {usedIn.length ? (
              <ul className="space-y-1.5 text-sm">
                {usedIn.map((v) => (
                  <li key={v.id}>
                    <Link className="underline-offset-4 hover:underline" href={`/videos/${v.id}`}>{v.title}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">Not attached to a video yet.</p>
            )}
          </Section>
          <Backlinks targetId={`style:${style.id}`} />
        </div>
      </div>
    </>
  );
}
