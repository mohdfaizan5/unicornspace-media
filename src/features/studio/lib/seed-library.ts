// Demo styles, notes and lesson plans. Placeholder content to be replaced with the studio's own.
import type { LearningDoc, RichContent, Style, StyleReference } from "./types";

const text = (value: string): RichContent => ({ type: "text", text: value });
const paragraph = (...content: RichContent[]): RichContent => ({ type: "paragraph", content });
const p = (value: string) => paragraph(text(value));
const heading = (value: string): RichContent => ({ type: "heading", attrs: { level: 2 }, content: [text(value)] });
const bullets = (...items: string[]): RichContent => ({
  type: "bulletList",
  content: items.map((item) => ({ type: "listItem", content: [p(item)] })),
});
const mention = (id: string, label: string): RichContent => ({
  type: "mention",
  attrs: { id, label, mentionSuggestionChar: "@" },
});
const doc = (...content: RichContent[]): RichContent => ({ type: "doc", content });

/** Self-contained placeholder artwork so the demo board needs no uploads. */
function artwork(label: string, hue: number, height: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="${height}" viewBox="0 0 480 ${height}"><rect width="480" height="${height}" fill="hsl(${hue} 35% 22%)"/><rect x="24" y="${height - 120}" width="432" height="72" rx="12" fill="hsl(${hue} 70% 62%)"/><text x="240" y="${height - 75}" font-family="system-ui,sans-serif" font-size="28" font-weight="700" text-anchor="middle" fill="hsl(${hue} 40% 12%)">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function createLibrarySeed(at: (days: number) => string): { styles: Style[]; docs: LearningDoc[] } {
  const image = (id: string, title: string, caption: string, tags: string[], hue: number, height: number): StyleReference => ({
    id,
    kind: "image",
    title,
    caption,
    tags,
    imageUrl: artwork(title, hue, height),
    status: "approved",
    addedBy: "u_admin",
    createdAt: at(-9),
  });
  const video = (id: string, title: string, caption: string, tags: string[], videoUrl: string): StyleReference => ({
    id,
    kind: "video",
    title,
    caption,
    tags,
    videoUrl,
    status: "approved",
    addedBy: "u_meera",
    createdAt: at(-6),
  });

  const styles: Style[] = [
    {
      id: "style_punchy",
      name: "Punchy short-form",
      format: "short_form",
      summary: "Fast hook, big captions, a cut on every beat.",
      tags: ["captions", "hook", "pacing"],
      sopId: "sop_short",
      doList: ["Open on the payoff", "Keep captions to 4 words a line", "Cut on the beat"],
      avoidList: ["Logo intros", "Static shots longer than 3 seconds", "Captions under platform buttons"],
      guide: doc(
        heading("What it is"),
        p("A vertical edit built to survive the first three seconds of a feed."),
        heading("How it feels"),
        bullets("Energetic but readable", "One idea per video"),
        paragraph(text("Read "), mention("doc:doc_hooks", "Writing hooks that hold"), text(" before your first cut.")),
      ),
      references: [
        image("ref_captions", "BIG CAPTIONS", "Two words, high contrast, centred in the safe zone.", ["captions"], 48, 640),
        image("ref_cold_open", "COLD OPEN", "The result is on screen before anyone speaks.", ["hook"], 205, 360),
        image("ref_zoom", "PUNCH IN", "A small zoom marks the new thought without a hard cut.", ["pacing", "transitions"], 320, 480),
        video("ref_short_video", "Rhythm example", "Watch how every cut lands on the beat.", ["pacing"], "https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
        {
          ...image("ref_suggested", "EMOJI POP", "Could work for lighter topics.", ["captions"], 140, 420),
          status: "suggested",
          addedBy: "u_rahul",
          createdAt: at(-1),
        },
      ],
      updatedAt: at(-2),
    },
    {
      id: "style_doc",
      name: "Calm documentary",
      format: "long_form",
      summary: "Let moments breathe. Natural sound carries the story.",
      tags: ["storytelling", "colour"],
      sopId: "sop_editing",
      doList: ["Hold reaction shots", "Lead with natural sound", "Grade warm and gentle"],
      avoidList: ["Whoosh effects", "Jump cuts in emotional lines"],
      guide: doc(heading("What it is"), p("Long-form storytelling for founders and customers. The edit stays out of the way.")),
      references: [
        image("ref_grade", "WARM GRADE", "Soft highlights and true skin tones.", ["colour"], 22, 320),
        image("ref_lower", "LOWER THIRD", "Name and role, one weight, no animation tricks.", ["typography"], 255, 360),
      ],
      updatedAt: at(-8),
    },
  ];

  const docs: LearningDoc[] = [
    {
      id: "doc_hooks",
      kind: "note",
      title: "Writing hooks that hold",
      summary: "Three openings that earn the next five seconds.",
      tags: ["hook"],
      steps: [],
      createdBy: "u_meera",
      updatedAt: at(-4),
      content: doc(
        heading("Three openings"),
        bullets("Show the result first", "Ask the question the viewer already has", "Start mid-action"),
        paragraph(text("These apply directly to "), mention("style:style_punchy", "Punchy short-form"), text(".")),
      ),
    },
    {
      id: "doc_audio",
      kind: "note",
      title: "Dialogue levels",
      summary: "How to keep voices clear over music.",
      tags: ["audio"],
      steps: [],
      createdBy: "u_admin",
      updatedAt: at(-11),
      content: doc(p("Duck music under speech and check the mix on phone speakers."), paragraph(text("Pairs with "), mention("doc:doc_hooks", "Writing hooks that hold"), text("."))),
    },
    {
      id: "doc_onboarding",
      kind: "lesson",
      title: "New editor: first week",
      summary: "What to read and study before your first assignment.",
      tags: ["onboarding"],
      createdBy: "u_admin",
      updatedAt: at(-3),
      content: doc(p("Work through the steps in order. Ask in review if something is unclear.")),
      steps: [
        { id: "step_1", title: "Learn what makes a hook", docId: "doc_hooks" },
        { id: "step_2", title: "Study the short-form style", styleId: "style_punchy" },
        { id: "step_3", title: "Get your audio right", docId: "doc_audio" },
      ],
    },
  ];

  return { styles, docs };
}
