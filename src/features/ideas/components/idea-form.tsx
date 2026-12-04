"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toastManager } from "@/components/ui/toast";
import { LinkListInput } from "@/features/studio/components/link-list-input";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { PageHeader, Section } from "@/features/studio/components/ui-bits";
import { createIdea } from "../lib/actions";

function Form() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState("");

  return (
    <>
      <PageHeader back={{ href: "/ideas", label: "Ideas" }} title="New idea" />
      <form
        className="space-y-4"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return setError("Give the idea a title.");
          const id = createIdea({ title: title.trim(), description: description.trim(), referenceLinks: links });
          toastManager.add({ title: "Idea added to the backlog", type: "success" });
          router.push(`/ideas/${id}`);
        }}
      >
        <Section title="Idea">
          <div className="space-y-4">
            <Field invalid={!!error}>
              <FieldLabel>Title</FieldLabel>
              <Input onChange={(e) => setTitle(e.target.value)} type="text" value={title} />
              {error && <p className="text-destructive-foreground text-xs" role="alert">{error}</p>}
            </Field>
            <Field>
              <FieldLabel>Description</FieldLabel>
              <Textarea onChange={(e) => setDescription(e.target.value)} value={description} />
            </Field>
            <Field>
              <FieldLabel>Reference links</FieldLabel>
              <LinkListInput onChange={setLinks} value={links} />
            </Field>
          </div>
        </Section>
        <div className="flex justify-end gap-2">
          <Button render={<Link href="/ideas" />} variant="ghost">Cancel</Button>
          <Button type="submit">Add idea</Button>
        </div>
      </form>
    </>
  );
}

export const IdeaForm = () => (
  <RequirePermission permission="ideas:manage">
    <Form />
  </RequirePermission>
);
