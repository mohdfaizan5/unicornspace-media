"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toastManager } from "@/components/ui/toast";
import { EMPTY_CONTENT, RichText } from "@/features/studio/components/rich-text";
import { NoAccess } from "@/features/studio/components/studio-gate";
import { TagInput } from "@/features/studio/components/tag-input";
import { PageHeader, Section, SimpleSelect } from "@/features/studio/components/ui-bits";
import { createId } from "@/features/studio/lib/ids";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import type { LearningDoc, LessonStep } from "@/features/studio/lib/types";
import { allTags } from "@/features/styles/lib/selectors";
import { canCreate, canEdit, saveDoc } from "../lib/actions";

const NONE = "none";

function StepsEditor({ steps, onChange, selfId }: { steps: LessonStep[]; onChange: (steps: LessonStep[]) => void; selfId?: string }) {
  const { docs, styles } = useStudio();
  const options = [
    { value: NONE, label: "No link" },
    ...docs.filter((d) => d.id !== selfId).map((d) => ({ value: `doc:${d.id}`, label: `${d.kind === "lesson" ? "Lesson" : "Note"}: ${d.title}` })),
    ...styles.map((s) => ({ value: `style:${s.id}`, label: `Style: ${s.name}` })),
  ];
  const update = (id: string, patch: Partial<LessonStep>) => onChange(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const move = (from: number, to: number) => {
    const next = [...steps];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <ol className="space-y-3">
        {steps.map((step, i) => (
          <li className="flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center" key={step.id}>
            <Input aria-label={`Step ${i + 1} title`} className="flex-1" onChange={(e) => update(step.id, { title: e.target.value })} placeholder={`Step ${i + 1}`} type="text" value={step.title} />
            <SimpleSelect
              className="sm:w-60"
              label={`Step ${i + 1} link`}
              onChange={(value) => {
                const [type, id] = value.split(":");
                update(step.id, { docId: type === "doc" ? id : undefined, styleId: type === "style" ? id : undefined });
              }}
              options={options}
              value={step.docId ? `doc:${step.docId}` : step.styleId ? `style:${step.styleId}` : NONE}
            />
            <div className="flex justify-end gap-1">
              <Button aria-label="Move step up" disabled={i === 0} onClick={() => move(i, i - 1)} size="icon-sm" variant="ghost"><ArrowUpIcon /></Button>
              <Button aria-label="Move step down" disabled={i === steps.length - 1} onClick={() => move(i, i + 1)} size="icon-sm" variant="ghost"><ArrowDownIcon /></Button>
              <Button aria-label="Remove step" onClick={() => onChange(steps.filter((s) => s.id !== step.id))} size="icon-sm" variant="ghost"><XIcon /></Button>
            </div>
          </li>
        ))}
      </ol>
      <Button onClick={() => onChange([...steps, { id: createId("step"), title: "" }])} size="sm" variant="outline">
        <PlusIcon aria-hidden /> Add step
      </Button>
    </div>
  );
}

function Form({ kind, doc }: { kind: LearningDoc["kind"]; doc?: LearningDoc }) {
  const router = useRouter();
  const state = useStudio();
  const [title, setTitle] = useState(doc?.title ?? "");
  const [summary, setSummary] = useState(doc?.summary ?? "");
  const [tags, setTags] = useState(doc?.tags ?? []);
  const [content, setContent] = useState(doc?.content ?? EMPTY_CONTENT);
  const [steps, setSteps] = useState<LessonStep[]>(doc?.steps ?? []);
  const [error, setError] = useState("");
  const noun = kind === "lesson" ? "lesson plan" : "note";
  const back = doc ? `/learning/${doc.id}` : "/learning";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const filled = steps.filter((s) => s.title.trim() || s.docId || s.styleId);
    if (!title.trim()) return setError(`Give the ${noun} a title.`);
    if (kind === "lesson" && !filled.length) return setError("Add at least one step.");
    if (filled.some((s) => !s.title.trim())) return setError("Every step needs a title.");
    const id = saveDoc({ kind, title: title.trim(), summary: summary.trim(), tags, content, steps: kind === "lesson" ? filled : [] }, doc?.id);
    toastManager.add({ title: doc ? "Saved" : `Created ${noun}`, type: "success" });
    router.push(`/learning/${id}`);
  };

  return (
    <>
      <PageHeader back={{ href: back, label: "Back" }} title={doc ? `Edit ${doc.title}` : `New ${noun}`} />
      {/* Enter inside the editor or a step must not submit the page. */}
      <form
        className="space-y-4"
        noValidate
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement && !e.defaultPrevented) e.preventDefault();
        }}
        onSubmit={submit}
      >
        <Section title="Basics">
          <div className="space-y-4">
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input onChange={(e) => setTitle(e.target.value)} type="text" value={title} />
            </Field>
            <Field>
              <FieldLabel>Summary</FieldLabel>
              <Input onChange={(e) => setSummary(e.target.value)} type="text" value={summary} />
            </Field>
            <Field>
              <FieldLabel>Tags</FieldLabel>
              <TagInput onChange={setTags} suggestions={allTags(state)} value={tags} />
            </Field>
          </div>
        </Section>
        <Section description="Type @ to link another note, lesson plan or style." title={kind === "lesson" ? "Introduction" : "Content"}>
          <RichText label="Content" onChange={setContent} value={content} />
        </Section>
        {kind === "lesson" && (
          <Section description="The order someone should study things in." title="Steps">
            <StepsEditor onChange={setSteps} selfId={doc?.id} steps={steps} />
          </Section>
        )}
        {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button render={<Link href={back} />} variant="ghost">Cancel</Button>
          <Button type="submit">{doc ? "Save" : `Create ${noun}`}</Button>
        </div>
      </form>
    </>
  );
}

export function DocForm({ docId, kind = "note" }: { docId?: string; kind?: LearningDoc["kind"] }) {
  const user = useCurrentUser();
  const { docs } = useStudio();
  const doc = docs.find((d) => d.id === docId);
  if (docId && !doc) return <NoAccess title="Page not found" />;
  const allowed = doc ? canEdit(user, doc) : canCreate(user, kind);
  if (!allowed) return <NoAccess />;
  return <Form doc={doc} key={doc?.id ?? kind} kind={doc?.kind ?? kind} />;
}
