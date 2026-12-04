"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toastManager } from "@/components/ui/toast";
import { EMPTY_CONTENT, RichText } from "@/features/studio/components/rich-text";
import { NoAccess, RequirePermission } from "@/features/studio/components/studio-gate";
import { TagInput } from "@/features/studio/components/tag-input";
import { PageHeader, Section, SimpleSelect } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import { STYLE_FORMATS, type Style, type StyleFormat } from "@/features/studio/lib/types";
import { saveStyle } from "../lib/actions";
import { allTags, FORMAT_LABEL } from "../lib/selectors";

const NO_SOP = "none";
const lines = (value: string) => [...new Set(value.split("\n").map((l) => l.trim()).filter(Boolean))];

function Form({ style }: { style?: Style }) {
  const router = useRouter();
  const state = useStudio();
  const [name, setName] = useState(style?.name ?? "");
  const [format, setFormat] = useState<StyleFormat>(style?.format ?? "short_form");
  const [summary, setSummary] = useState(style?.summary ?? "");
  const [tags, setTags] = useState(style?.tags ?? []);
  const [sopId, setSopId] = useState(style?.sopId ?? NO_SOP);
  const [guide, setGuide] = useState(style?.guide ?? EMPTY_CONTENT);
  const [doText, setDoText] = useState(style?.doList.join("\n") ?? "");
  const [avoidText, setAvoidText] = useState(style?.avoidList.join("\n") ?? "");
  const [error, setError] = useState("");
  const back = style ? `/styles/${style.id}` : "/styles";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Give the style a name.");
    if (!summary.trim()) return setError("Add a one-line summary.");
    const id = saveStyle(
      { name: name.trim(), format, summary: summary.trim(), tags, guide, doList: lines(doText), avoidList: lines(avoidText), sopId: sopId === NO_SOP ? undefined : sopId },
      style?.id,
    );
    toastManager.add({ title: style ? "Style saved" : "Style created", description: style ? "Existing video briefs keep the old copy." : "Now add some references.", type: "success" });
    router.push(`/styles/${id}`);
  };

  return (
    <>
      <PageHeader back={{ href: back, label: "Back" }} title={style ? `Edit ${style.name}` : "New style"} />
      <form className="space-y-4" noValidate onSubmit={submit}>
        <Section title="Basics">
          <div className="space-y-4">
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input onChange={(e) => setName(e.target.value)} type="text" value={name} />
            </Field>
            <Field>
              <FieldLabel>Summary</FieldLabel>
              <Input onChange={(e) => setSummary(e.target.value)} placeholder="One line an editor can remember" type="text" value={summary} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Format</FieldLabel>
                <SimpleSelect label="Format" onChange={setFormat} options={STYLE_FORMATS.map((f) => ({ value: f, label: FORMAT_LABEL[f] }))} value={format} />
              </Field>
              <Field>
                <FieldLabel>Suggested checklist</FieldLabel>
                <SimpleSelect label="Suggested checklist" onChange={setSopId} options={[{ value: NO_SOP, label: "None" }, ...state.sops.map((s) => ({ value: s.id, label: s.title }))]} value={sopId} />
              </Field>
            </div>
            <Field>
              <FieldLabel>Tags</FieldLabel>
              <TagInput onChange={setTags} suggestions={allTags(state)} value={tags} />
            </Field>
          </div>
        </Section>
        <Section description="What it is, when to use it and how it should feel." title="Guide">
          <RichText label="Style guide" onChange={setGuide} value={guide} />
        </Section>
        <Section title="Quick rules">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel>Do this</FieldLabel>
              <Textarea onChange={(e) => setDoText(e.target.value)} value={doText} />
              <FieldDescription>One rule per line.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Avoid this</FieldLabel>
              <Textarea onChange={(e) => setAvoidText(e.target.value)} value={avoidText} />
              <FieldDescription>One rule per line.</FieldDescription>
            </Field>
          </div>
        </Section>
        {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button render={<Link href={back} />} variant="ghost">Cancel</Button>
          <Button type="submit">{style ? "Save style" : "Create style"}</Button>
        </div>
      </form>
    </>
  );
}

function Loader({ styleId }: { styleId?: string }) {
  const { styles } = useStudio();
  const style = styles.find((s) => s.id === styleId);
  if (styleId && !style) return <NoAccess title="Style not found" />;
  return <Form style={style} />;
}

export const StyleForm = ({ styleId }: { styleId?: string }) => (
  <RequirePermission permission="styles:manage">
    <Loader styleId={styleId} />
  </RequirePermission>
);
