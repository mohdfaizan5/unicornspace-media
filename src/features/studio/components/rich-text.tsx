"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRouter } from "next/navigation";
import { Link, RichTextEditor } from "@/components/editor";
import { Mention } from "@/components/editor/extensions/mention";
import { libraryHref, searchLibrary } from "../lib/library-links";
import { getState } from "../lib/store";
import type { RichContent } from "../lib/types";
import "@/components/editor/style.css";
import "@/components/editor/extensions/mention/style.css";

export const EMPTY_CONTENT: RichContent = { type: "doc", content: [{ type: "paragraph" }] };

/**
 * The studio's one rich text surface (editorcn on Tiptap). Content is stored as
 * Tiptap JSON. Typing "@" links a note, lesson plan or style.
 *
 * BACKEND: store the JSON in a jsonb column; validate the node types server-side
 * and derive public.doc_links from the mention nodes on every save.
 */
export function RichText({
  value,
  onChange,
  editable = true,
  label,
}: {
  value: RichContent;
  onChange?: (value: RichContent) => void;
  editable?: boolean;
  label: string;
}) {
  const router = useRouter();
  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions: [
      StarterKit.configure({ link: false, heading: { levels: [2, 3] } }),
      Link,
      Placeholder.configure({ placeholder: "Write here. Type @ to link a note or style." }),
      Mention.configure({ heading: "Link to", items: (query) => searchLibrary(getState(), query) }),
    ],
    editorProps: { attributes: { "aria-label": label } },
    content: value,
    onUpdate: ({ editor }) => onChange?.(editor.getJSON()),
  });

  return (
    <div
      onClick={(event) => {
        if (editable) return;
        const target = (event.target as HTMLElement).closest<HTMLElement>('span[data-type="mention"]');
        const href = target?.dataset.id && libraryHref(target.dataset.id);
        if (href) router.push(href);
      }}
    >
      <RichTextEditor
        className={editable ? undefined : "border-0 bg-transparent p-0 [&_span[data-type=mention]]:cursor-pointer"}
        editable={editable}
        editor={editor}
        variant={editable ? "default" : "subtle"}
      >
        {editable && (
          <RichTextEditor.Toolbar>
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.H2 />
              <RichTextEditor.H3 />
              <RichTextEditor.Bold />
              <RichTextEditor.Italic />
              <RichTextEditor.Underline />
            </RichTextEditor.ControlsGroup>
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.BulletList />
              <RichTextEditor.OrderedList />
              <RichTextEditor.Blockquote />
              <RichTextEditor.Link />
              <RichTextEditor.Unlink />
            </RichTextEditor.ControlsGroup>
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.Undo />
              <RichTextEditor.Redo />
            </RichTextEditor.ControlsGroup>
          </RichTextEditor.Toolbar>
        )}
        <RichTextEditor.Content
          className={editable ? "[&_.ProseMirror]:min-h-40 [&_.ProseMirror]:p-4 [&_.ProseMirror]:outline-none" : "border-0 bg-transparent [&_.ProseMirror]:outline-none"}
        />
      </RichTextEditor>
    </div>
  );
}
