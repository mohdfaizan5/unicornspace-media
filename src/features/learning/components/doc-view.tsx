"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Backlinks } from "@/features/studio/components/backlinks";
import { RichText } from "@/features/studio/components/rich-text";
import { NoAccess } from "@/features/studio/components/studio-gate";
import { PageHeader, Pill, Section } from "@/features/studio/components/ui-bits";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import type { LessonStep } from "@/features/studio/lib/types";
import { canEdit, deleteDoc } from "../lib/actions";

function Steps({ steps }: { steps: LessonStep[] }) {
  const { docs, styles } = useStudio();
  return (
    <ol className="space-y-3">
      {steps.map((step, i) => {
        const doc = docs.find((d) => d.id === step.docId);
        const style = styles.find((s) => s.id === step.styleId);
        const target = doc ? { href: `/learning/${doc.id}`, label: doc.title } : style ? { href: `/styles/${style.id}`, label: style.name } : null;
        return (
          <li className="flex gap-3" key={step.id}>
            <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-medium text-xs tabular-nums">{i + 1}</span>
            <div className="min-w-0 text-sm">
              <p className="font-medium">{step.title}</p>
              {target ? (
                <Link className="text-muted-foreground underline underline-offset-4" href={target.href}>{target.label}</Link>
              ) : (
                (step.docId || step.styleId) && <p className="text-muted-foreground">The linked page was deleted.</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function DocView({ docId }: { docId: string }) {
  const user = useCurrentUser();
  const router = useRouter();
  const { docs } = useStudio();
  const doc = docs.find((d) => d.id === docId);
  if (!doc) return <NoAccess description="It may have been deleted." title="Page not found" />;

  return (
    <>
      <PageHeader back={{ href: "/learning", label: "Learning" }} description={doc.summary || undefined} title={doc.title}>
        <Pill tone="info">{doc.kind === "lesson" ? "Lesson plan" : "Note"}</Pill>
        {canEdit(user, doc) && (
          <>
            <Button render={<Link href={`/learning/${doc.id}/edit`} />} size="sm" variant="outline">
              <PencilIcon aria-hidden /> Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger render={<Button size="sm" variant="ghost" />}>
                <Trash2Icon aria-hidden /> Delete
              </AlertDialogTrigger>
              <AlertDialogPopup>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete “{doc.title}”?</AlertDialogTitle>
                  <AlertDialogDescription>Links pointing here will stop working. This can&apos;t be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogClose render={<Button variant="ghost" />}>Cancel</AlertDialogClose>
                  <AlertDialogClose
                    render={
                      <Button
                        onClick={() => {
                          router.push("/learning");
                          deleteDoc(doc.id);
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
          <Section title={doc.kind === "lesson" ? "Introduction" : "Note"}>
            <RichText editable={false} label={doc.title} value={doc.content} />
          </Section>
          {doc.kind === "lesson" && (
            <Section description="Study in order." title="Steps">
              <Steps steps={doc.steps} />
            </Section>
          )}
        </div>
        <div className="space-y-4">
          {doc.tags.length > 0 && (
            <Section title="Tags">
              <p className="flex flex-wrap gap-1">
                {doc.tags.map((t) => (
                  <Pill key={t}>{t}</Pill>
                ))}
              </p>
            </Section>
          )}
          <Backlinks targetId={`doc:${doc.id}`} />
        </div>
      </div>
    </>
  );
}
