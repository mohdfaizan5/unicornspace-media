"use client";

import Link from "next/link";
import { CopyIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { toastManager } from "@/components/ui/toast";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { EmptyState, PageHeader, Section } from "@/features/studio/components/ui-bits";
import { formatDay } from "@/features/studio/lib/format";
import { useStudio } from "@/features/studio/lib/store";
import { checklistProgress } from "@/features/videos/lib/selectors";
import { deleteSop, duplicateSop } from "../lib/actions";

function Library() {
  const { sops } = useStudio();
  const newButton = (
    <Button render={<Link href="/sops/new" />}>
      <PlusIcon aria-hidden /> New SOP
    </Button>
  );

  return (
    <>
      <PageHeader description="Reusable checklists. Videos get their own copy, so edits here only affect future projects." title="SOP library">
        {newButton}
      </PageHeader>
      {sops.length === 0 ? (
        <EmptyState description="Create your first checklist." title="No SOPs yet">{newButton}</EmptyState>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sops.map((sop) => (
            <Section description={sop.description || undefined} key={sop.id} title={sop.title}>
              <ul className="space-y-1 text-sm">
                {sop.items.map((section) => (
                  <li className="flex justify-between gap-3" key={section.id}>
                    <span className="truncate">{section.title}</span>
                    <span className="text-muted-foreground tabular-nums">{section.children.length} tasks</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-muted-foreground text-xs">
                {checklistProgress(sop.items).total} steps · updated {formatDay(sop.updatedAt)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button render={<Link href={`/sops/${sop.id}/edit`} />} size="sm" variant="outline">
                  <PencilIcon aria-hidden /> Edit
                </Button>
                <Button
                  onClick={() => {
                    duplicateSop(sop.id);
                    toastManager.add({ title: "SOP duplicated", type: "success" });
                  }}
                  size="sm"
                  variant="ghost"
                >
                  <CopyIcon aria-hidden /> Duplicate
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger render={<Button size="sm" variant="ghost" />}>
                    <Trash2Icon aria-hidden /> Delete
                  </AlertDialogTrigger>
                  <AlertDialogPopup>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete “{sop.title}”?</AlertDialogTitle>
                      <AlertDialogDescription>Existing videos keep their copied checklists. This can&apos;t be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogClose render={<Button variant="ghost" />}>Cancel</AlertDialogClose>
                      <AlertDialogClose render={<Button onClick={() => deleteSop(sop.id)} variant="destructive" />}>Delete</AlertDialogClose>
                    </AlertDialogFooter>
                  </AlertDialogPopup>
                </AlertDialog>
              </div>
            </Section>
          ))}
        </div>
      )}
    </>
  );
}

export const SopLibrary = () => (
  <RequirePermission permission="sops:manage">
    <Library />
  </RequirePermission>
);
