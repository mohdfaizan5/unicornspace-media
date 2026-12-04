"use client";

import { useState } from "react";
import { LockIcon, TriangleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toastManager } from "@/components/ui/toast";
import { Section } from "@/features/studio/components/ui-bits";
import type { Video } from "@/features/studio/lib/types";
import { submitVideo } from "../lib/actions";
import { isDriveOrYouTubeLink } from "../lib/links";
import { checklistProgress, openRevisionItems } from "../lib/selectors";

type Step = "unrecognised" | "access";

export function SubmissionPanel({ video }: { video: Video }) {
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState<Step>("access");
  const [open, setOpen] = useState(false);

  const requiredLeft = checklistProgress(video.checklist).requiredLeft;
  const revisionsLeft = openRevisionItems(video).filter((i) => !i.done).length;
  const round = video.submissions.length + 1;

  if (requiredLeft || revisionsLeft) {
    return (
      <Alert>
        <LockIcon />
        <AlertTitle>Submission is locked</AlertTitle>
        <AlertDescription>
          {[
            requiredLeft && `${requiredLeft} required checklist item${requiredLeft === 1 ? "" : "s"}`,
            revisionsLeft && `${revisionsLeft} revision item${revisionsLeft === 1 ? "" : "s"}`,
          ].filter(Boolean).join(" and ")}{" "}
          still to finish.
        </AlertDescription>
      </Alert>
    );
  }

  const confirm = () => {
    const result = submitVideo(video.id, link, notes);
    setOpen(false);
    if (!result.ok) return toastManager.add({ title: result.error, type: "error" });
    toastManager.add({ title: "Submitted for review", type: "success" });
  };

  return (
    <Section description={`Round ${round}`} title={round === 1 ? "Submit for review" : "Resubmit"}>
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!link.trim()) return setError("Paste your video link.");
          setError("");
          setStep(isDriveOrYouTubeLink(link) ? "access" : "unrecognised");
          setOpen(true);
        }}
      >
        <Field invalid={!!error}>
          <FieldLabel>Video link</FieldLabel>
          <Input onChange={(e) => setLink(e.target.value)} placeholder="Google Drive or YouTube link" type="url" value={link} />
          {error ? (
            <p className="text-destructive-foreground text-xs" role="alert">{error}</p>
          ) : (
            <FieldDescription>Google Drive or YouTube.</FieldDescription>
          )}
        </Field>
        <Field>
          <FieldLabel>Notes for the reviewer (optional)</FieldLabel>
          <Textarea onChange={(e) => setNotes(e.target.value)} value={notes} />
        </Field>
        <Button type="submit">Submit for review</Button>
      </form>

      {/* Both checks are warnings: the editor can always confirm and continue. */}
      <AlertDialog onOpenChange={setOpen} open={open}>
        <AlertDialogPopup>
          <AlertDialogHeader>
            <AlertDialogTitle>{step === "unrecognised" ? "Check your link" : "Before you submit"}</AlertDialogTitle>
            <AlertDialogDescription>
              {step === "unrecognised"
                ? "This doesn't look like a Google Drive or YouTube link. Are you sure you want to submit?"
                : "Please make sure the video is accessible to the reviewer. For Google Drive, check that sharing permissions are set to Anyone with the link."}
            </AlertDialogDescription>
            <p className="flex items-start gap-2 break-all text-muted-foreground text-sm">
              <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-warning" />
              {link}
            </p>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="ghost" />}>Go back</AlertDialogClose>
            {step === "unrecognised" ? (
              <Button onClick={() => setStep("access")}>Yes, continue</Button>
            ) : (
              <Button onClick={confirm}>Confirm and submit</Button>
            )}
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </Section>
  );
}
