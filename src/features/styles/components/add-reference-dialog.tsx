"use client";

import { ImagePlusIcon, PlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogPopup, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toastManager } from "@/components/ui/toast";
import { TagInput } from "@/features/studio/components/tag-input";
import { isHttpUrl } from "@/features/studio/lib/format";
import { useStudio } from "@/features/studio/lib/store";
import { addReference } from "../lib/actions";
import { compressImage, formatBytes, saveImage } from "../lib/images";
import { allTags } from "../lib/selectors";

interface Picked {
  blob: Blob;
  originalSize: number;
  preview: string;
}

function ReferenceForm({ styleId, suggesting, onDone }: { styleId: string; suggesting: boolean; onDone: () => void }) {
  const state = useStudio();
  const [kind, setKind] = useState<"image" | "video">("image");
  const [picked, setPicked] = useState<Picked | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (picked && URL.revokeObjectURL(picked.preview)), [picked]);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const blob = await compressImage(file);
      setPicked({ blob, originalSize: file.size, preview: URL.createObjectURL(blob) });
      setTitle((current) => current || file.name.replace(/\.[^.]+$/, ""));
    } catch (problem) {
      setPicked(null);
      setError(problem instanceof Error ? problem.message : "That image couldn't be added.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem =
      (kind === "image" && !picked && "Add an image.") ||
      (kind === "video" && !isHttpUrl(videoUrl.trim()) && "Paste a full video link starting with https://") ||
      (!title.trim() && "Give the reference a title.") ||
      (!caption.trim() && "Explain why this is a good example.");
    if (problem) return setError(problem);
    setBusy(true);
    try {
      const imageKey = kind === "image" ? await saveImage(picked!.blob) : undefined;
      addReference(styleId, {
        kind,
        title: title.trim(),
        caption: caption.trim(),
        tags,
        imageKey,
        videoUrl: kind === "video" ? videoUrl.trim() : undefined,
      });
      toastManager.add({ title: suggesting ? "Suggestion sent for approval" : "Reference added", type: "success" });
      onDone();
    } catch {
      setError("This browser couldn't store the image.");
      setBusy(false);
    }
  };

  return (
    <form
      className="flex min-h-0 flex-col"
      noValidate
      onPaste={(e) => {
        const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
        if (!file) return;
        e.preventDefault();
        setKind("image");
        void choose(file);
      }}
      onSubmit={submit}
    >
      <DialogPanel className="space-y-4">
        <Tabs onValueChange={(next) => setKind(next as "image" | "video")} value={kind}>
          <TabsList>
            <TabsTab value="image">Image</TabsTab>
            <TabsTab value="video">Video link</TabsTab>
          </TabsList>
          <TabsPanel value="image">
            <input
              accept="image/*"
              aria-label="Image file"
              className="sr-only"
              onChange={(e) => {
                void choose(e.target.files?.[0]);
                e.target.value = "";
              }}
              ref={input}
              tabIndex={-1}
              type="file"
            />
            <button
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed p-4 text-muted-foreground text-sm outline-none hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void choose(e.dataTransfer.files[0]);
              }}
              type="button"
            >
              {picked ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="Selected reference" className="max-h-48 rounded-lg" src={picked.preview} />
                  <span className="tabular-nums">
                    {formatBytes(picked.originalSize)} → {formatBytes(picked.blob.size)} · click to replace
                  </span>
                </>
              ) : (
                <>
                  <ImagePlusIcon aria-hidden className="size-6" />
                  <span>{busy ? "Compressing…" : "Click, drop or paste an image"}</span>
                  <span className="text-xs">Under 10 MB. Saved at 80% quality.</span>
                </>
              )}
            </button>
          </TabsPanel>
          <TabsPanel value="video">
            <Field>
              <FieldLabel>Video link</FieldLabel>
              <Input onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/…" type="url" value={videoUrl} />
              <FieldDescription>YouTube and Drive links play inside the studio.</FieldDescription>
            </Field>
          </TabsPanel>
        </Tabs>
        <Field>
          <FieldLabel>Title</FieldLabel>
          <Input onChange={(e) => setTitle(e.target.value)} type="text" value={title} />
        </Field>
        <Field>
          <FieldLabel>Why is this a good example?</FieldLabel>
          <Textarea onChange={(e) => setCaption(e.target.value)} value={caption} />
        </Field>
        <Field>
          <FieldLabel>Tags</FieldLabel>
          <TagInput onChange={setTags} suggestions={allTags(state)} value={tags} />
        </Field>
        {error && <p className="text-destructive-foreground text-sm" role="alert">{error}</p>}
      </DialogPanel>
      <DialogFooter>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button loading={busy} type="submit">{suggesting ? "Send suggestion" : "Add reference"}</Button>
      </DialogFooter>
    </form>
  );
}

export function AddReferenceDialog({ styleId, suggesting }: { styleId: string; suggesting: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger render={<Button size="sm" />}>
        <PlusIcon aria-hidden /> {suggesting ? "Suggest reference" : "Add reference"}
      </DialogTrigger>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>{suggesting ? "Suggest a reference" : "Add a reference"}</DialogTitle>
          <DialogDescription>
            {suggesting ? "An admin or manager approves it before the team sees it." : "Show the team what good looks like."}
          </DialogDescription>
        </DialogHeader>
        <ReferenceForm onDone={() => setOpen(false)} styleId={styleId} suggesting={suggesting} />
      </DialogPopup>
    </Dialog>
  );
}
