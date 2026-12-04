"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toastManager } from "@/components/ui/toast";
import { NoAccess, RequirePermission } from "@/features/studio/components/studio-gate";
import { PageHeader, Section } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import type { Sop } from "@/features/studio/lib/types";
import { saveSop } from "../lib/actions";
import { newNode, pruneEmpty } from "../lib/checklist";
import { ChecklistEditor } from "./checklist-editor";

function Editor({ sop }: { sop?: Sop }) {
  const router = useRouter();
  const [title, setTitle] = useState(sop?.title ?? "");
  const [description, setDescription] = useState(sop?.description ?? "");
  const [items, setItems] = useState(() => sop?.items ?? [newNode()]);
  const [error, setError] = useState("");

  return (
    <>
      <PageHeader back={{ href: "/sops", label: "SOP library" }} title={sop ? "Edit SOP" : "New SOP"} />
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return setError("Give the SOP a title.");
          if (!pruneEmpty(items).length) return setError("Add at least one checklist item.");
          saveSop({ title, description, items }, sop?.id);
          toastManager.add({ title: "SOP saved", type: "success" });
          router.push("/sops");
        }}
      >
        <Section title="Details">
          <div className="space-y-4">
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input onChange={(e) => setTitle(e.target.value)} type="text" value={title} />
            </Field>
            <Field>
              <FieldLabel>Description</FieldLabel>
              <Textarea onChange={(e) => setDescription(e.target.value)} value={description} />
            </Field>
          </div>
        </Section>
        <Section description="Sections, tasks and subtasks." title="Checklist">
          <ChecklistEditor onChange={setItems} value={items} />
        </Section>
        {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button render={<Link href="/sops" />} variant="ghost">Cancel</Button>
          <Button type="submit">Save SOP</Button>
        </div>
      </form>
    </>
  );
}

export function SopEditor({ sopId }: { sopId?: string }) {
  const { sops } = useStudio();
  const sop = sops.find((s) => s.id === sopId);
  return (
    <RequirePermission permission="sops:manage">
      {sopId && !sop ? <NoAccess description="It may have been deleted." title="SOP not found" /> : <Editor sop={sop} />}
    </RequirePermission>
  );
}
