// Links between styles, notes and lesson plans. A mention id is "doc:<id>" or "style:<id>".
import type { LearningDoc, RichContent, StudioState, Style } from "./types";

export function libraryHref(mentionId: string): string | null {
  const [type, id] = mentionId.split(":");
  if (!id || !/^[\w-]+$/.test(id)) return null;
  if (type === "doc") return `/learning/${id}`;
  return type === "style" ? `/styles/${id}` : null;
}

export function searchLibrary(d: StudioState, query: string) {
  const all = [
    ...d.docs.map((doc) => ({ id: `doc:${doc.id}`, label: doc.title, description: doc.kind === "lesson" ? "Lesson plan" : "Note" })),
    ...d.styles.map((style) => ({ id: `style:${style.id}`, label: style.name, description: "Style" })),
  ];
  const needle = query.trim().toLowerCase();
  return all.filter((item) => item.label.toLowerCase().includes(needle)).slice(0, 8);
}

export function mentionIds(content: RichContent): string[] {
  const own = content.type === "mention" && typeof content.attrs?.id === "string" ? [content.attrs.id as string] : [];
  return [...own, ...(content.content ?? []).flatMap(mentionIds)];
}

const docTargets = (doc: LearningDoc) => [
  ...mentionIds(doc.content),
  ...doc.steps.flatMap((s) => (s.docId ? [`doc:${s.docId}`] : s.styleId ? [`style:${s.styleId}`] : [])),
];

/** Everything that links to the target, for "Linked from" lists. */
export function backlinks(d: StudioState, targetId: string): { href: string; label: string; kind: string }[] {
  const docs = d.docs
    .filter((doc) => `doc:${doc.id}` !== targetId && docTargets(doc).includes(targetId))
    .map((doc) => ({ href: `/learning/${doc.id}`, label: doc.title, kind: doc.kind === "lesson" ? "Lesson plan" : "Note" }));
  const styles = d.styles
    .filter((style: Style) => `style:${style.id}` !== targetId && mentionIds(style.guide).includes(targetId))
    .map((style) => ({ href: `/styles/${style.id}`, label: style.name, kind: "Style" }));
  return [...docs, ...styles];
}
