"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/ui/toast";
import { KpiPicker } from "@/features/kpis/components/kpi-picker";
import { ChecklistEditor } from "@/features/sops/components/checklist-editor";
import { copyChecklist, newNode, pruneEmpty } from "@/features/sops/lib/checklist";
import { AttachedStyles, attachmentsFromBrief, BriefComposer } from "@/features/styles/components/brief-composer";
import { mergeAttachments } from "@/features/styles/lib/copy";
import { LinkListInput } from "@/features/studio/components/link-list-input";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { PageHeader, Section, SimpleSelect } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import { getComposerText, type ComposerValue } from "@/lib/composer-document";
import type { ChecklistNode, VideoKpi } from "@/features/studio/lib/types";
import { createVideo } from "../lib/actions";
import { assignmentDraft, AssignmentFields, estimateOf, validateAssignment } from "./assignment-fields";

const CUSTOM = "custom";

function Form() {
  const router = useRouter();
  const ideaId = useSearchParams().get("ideaId");
  const { sops, ideas, styles } = useStudio();
  // Converting an approved idea carries its information forward.
  const idea = ideas.find((i) => i.id === ideaId && i.status === "approved");

  const [title, setTitle] = useState(idea?.title ?? "");
  const [brief, setBrief] = useState<ComposerValue>(idea?.description ? [{ type: "text", text: idea.description }] : []);
  const [pickedStyles, setPickedStyles] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>(idea?.referenceLinks ?? []);
  const [assignment, setAssignment] = useState(() => assignmentDraft());
  const [sopId, setSopId] = useState<string | null>(null);
  const [checklist, setChecklist] = useState<ChecklistNode[]>([]);
  const [kpis, setKpis] = useState<VideoKpi[]>([]);
  const [error, setError] = useState("");

  const chooseSop = (id: string) => {
    setSopId(id);
    const sop = sops.find((s) => s.id === id);
    setChecklist(sop ? copyChecklist(sop.items) : [newNode()]);
  };

  const attachments = mergeAttachments([
    ...pickedStyles.map((styleId) => ({ styleId, referenceIds: null })),
    ...attachmentsFromBrief(brief),
  ]);
  // The first attached style with a checklist offers it; the manager decides.
  const suggestedSop = attachments
    .map((a) => styles.find((s) => s.id === a.styleId)?.sopId)
    .map((id) => sops.find((s) => s.id === id))
    .find((s) => s !== undefined);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const items = pruneEmpty(checklist);
    const problem =
      (!title.trim() && "Give the video a title.") ||
      validateAssignment(assignment) ||
      (!items.length && "Pick an SOP or add at least one checklist item.") ||
      (!kpis.length && "Select at least one KPI.");
    if (problem) return setError(problem);
    const sop = sops.find((s) => s.id === sopId);
    const id = createVideo(
      {
        title: title.trim(),
        description: getComposerText(brief).trim(),
        styleAttachments: attachments,
        referenceLinks: links,
        primaryEditorId: assignment.primaryEditorId!,
        additionalEditorIds: assignment.additionalEditorIds,
        estimateMinutes: estimateOf(assignment),
        deadline: new Date(assignment.deadline).toISOString(),
        sopId: sop?.id,
        sopName: sop?.title ?? "Custom checklist",
        checklist: items,
        kpis,
      },
      idea?.id,
    );
    toastManager.add({ title: "Video created", description: "It's now on the editor's dashboard.", type: "success" });
    router.push(`/videos/${id}`);
  };

  return (
    <>
      <PageHeader
        back={{ href: "/videos", label: "Video board" }}
        description={idea ? `Converting the idea “${idea.title}”.` : undefined}
        title="New video"
      />
      <form className="space-y-4" noValidate onSubmit={submit}>
        <Section title="Brief">
          <div className="space-y-4">
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input onChange={(e) => setTitle(e.target.value)} type="text" value={title} />
            </Field>
            <Field>
              <FieldLabel>Description</FieldLabel>
              <BriefComposer onChange={setBrief} value={brief} />
            </Field>
            <Field>
              <FieldLabel>Styles to follow</FieldLabel>
              <AttachedStyles attachments={attachments} onPickedChange={setPickedStyles} picked={pickedStyles} />
              <FieldDescription>Copied into this video, so later library edits don&apos;t change the brief.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Reference links</FieldLabel>
              <LinkListInput onChange={setLinks} value={links} />
            </Field>
          </div>
        </Section>
        <Section title="Assignment">
          <AssignmentFields onChange={setAssignment} value={assignment} />
        </Section>
        <Section description="The checklist is copied into this video. Edits here never change the saved SOP." title="SOP checklist">
          <div className="space-y-4">
            <Field>
              <FieldLabel>Start from</FieldLabel>
              <SimpleSelect
                label="SOP"
                onChange={chooseSop}
                options={[...sops.map((s) => ({ value: s.id, label: s.title })), { value: CUSTOM, label: "Custom checklist" }]}
                placeholder="Select a saved SOP or create a custom one"
                value={sopId}
              />
              <FieldDescription>Switching replaces the checklist below.</FieldDescription>
            </Field>
            {suggestedSop && suggestedSop.id !== sopId && (
              <Button onClick={() => chooseSop(suggestedSop.id)} size="sm" variant="outline">
                Use the style&apos;s checklist: {suggestedSop.title}
              </Button>
            )}
            {sopId && <ChecklistEditor onChange={setChecklist} value={checklist} />}
          </div>
        </Section>
        <Section description="Star the important ones. Stars are visual only and don't change the maths." title="KPIs">
          <KpiPicker onChange={setKpis} value={kpis} />
        </Section>
        {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button render={<Link href="/videos" />} variant="ghost">Cancel</Button>
          <Button type="submit">Create video</Button>
        </div>
      </form>
    </>
  );
}

export const VideoForm = () => (
  <RequirePermission permission="projects:manage">
    <Form />
  </RequirePermission>
);
