"use client";

import { useState } from "react";
import { ListChecksIcon, UserCogIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toastManager } from "@/components/ui/toast";
import { ChecklistEditor } from "@/features/sops/components/checklist-editor";
import { pruneEmpty } from "@/features/sops/lib/checklist";
import type { Video } from "@/features/studio/lib/types";
import { replaceChecklist, updateAssignment } from "../lib/actions";
import { assignmentDraft, AssignmentFields, estimateOf, toLocalInput, validateAssignment } from "./assignment-fields";

export function AssignmentDialog({ video }: { video: Video }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => assignmentDraft(video));
  const [error, setError] = useState("");

  const save = () => {
    const problem = validateAssignment(draft);
    if (problem) return setError(problem);
    updateAssignment(video.id, {
      primaryEditorId: draft.primaryEditorId!,
      additionalEditorIds: draft.additionalEditorIds,
      estimateMinutes: estimateOf(draft),
      // The input drops seconds; keep the stored value unless it was really edited.
      deadline: draft.deadline === toLocalInput(video.deadline) ? video.deadline : new Date(draft.deadline).toISOString(),
    });
    setOpen(false);
    toastManager.add({ title: "Assignment updated", type: "success" });
  };

  return (
    <Dialog
      onOpenChange={(next) => {
        if (next) {
          setDraft(assignmentDraft(video));
          setError("");
        }
        setOpen(next);
      }}
      open={open}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        <UserCogIcon aria-hidden /> Assignment
      </DialogTrigger>
      <DialogPopup className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit assignment</DialogTitle>
          <DialogDescription>Every change is recorded in the project history.</DialogDescription>
        </DialogHeader>
        <DialogPanel className="space-y-3">
          <AssignmentFields onChange={setDraft} value={draft} />
          {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button onClick={save}>Save changes</Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}

export function ChecklistDialog({ video }: { video: Video }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(video.checklist);

  return (
    <Dialog
      onOpenChange={(next) => {
        if (next) setItems(video.checklist);
        setOpen(next);
      }}
      open={open}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        <ListChecksIcon aria-hidden /> Checklist
      </DialogTrigger>
      <DialogPopup className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit this video&apos;s checklist</DialogTitle>
          <DialogDescription>Only this video changes. The saved SOP stays as it is.</DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <ChecklistEditor onChange={setItems} value={items} />
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            onClick={() => {
              const next = pruneEmpty(items);
              if (!next.length) return toastManager.add({ title: "Keep at least one item", type: "error" });
              replaceChecklist(video.id, next);
              setOpen(false);
              toastManager.add({ title: "Checklist updated", type: "success" });
            }}
          >
            Save checklist
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
