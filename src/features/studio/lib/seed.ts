// Demo data for the mock store. Dates are relative to "now" so overdue and
// "this week" views always have something to show.
import { copyStyle } from "@/features/styles/lib/copy";
import { createLibrarySeed } from "./seed-library";
import type { ChecklistNode, Review, Role, StudioState, Submission, User, Video, VideoKpi } from "./types";

export const SEED_VERSION = 2;

const DAY = 86_400_000;

export function createSeedState(now = Date.now()): StudioState {
  const at = (days: number) => new Date(now + days * DAY).toISOString();
  let n = 0;
  const id = (prefix: string) => `${prefix}_seed${++n}`;

  const node = (title: string, children: ChecklistNode[] = [], done = false): ChecklistNode => ({
    id: id("chk"),
    title,
    required: true,
    done,
    children,
  });

  // Placeholder SOP from the PRD. Replace with the studio's real editing SOP.
  const editingSop = (done = false): ChecklistNode[] => [
    node("Audio", [node("Fix background noise", [], done), node("Normalize audio", [], done)]),
    node("B-roll", [
      node("Identify required B-roll", [], done),
      node("Generate B-roll", [], done),
      node("Insert footage", [], done),
    ]),
    node("Final review", [
      node("Check transitions", [], done),
      node("Check captions", [], done),
      node("Verify export quality", [], done),
    ]),
  ];

  const kpiNames = ["SFX", "Cuts", "Background Music", "Overall Flow", "Storytelling", "Overall Vibe"];
  const kpis = kpiNames.map((name, i) => ({ id: `kpi_${i + 1}`, name, archived: false }));
  const videoKpis = (): VideoKpi[] =>
    kpis.map((k, i) => ({ id: id("vk"), libraryKpiId: k.id, name: k.name, important: i === 1 || i === 4 }));

  interface Spec {
    title: string;
    editor: string;
    status: Video["status"];
    created: number;
    deadline: number;
    /** One entry per review round: [day offset, typical score]. */
    rounds?: [number, number][];
    pendingSubmission?: number;
    extra?: string[];
  }

  const specs: Spec[] = [
    { title: "Founder story: Why we started", editor: "u_rahul", status: "approved", created: -24, deadline: -17, rounds: [[-20, 7], [-18, 9]] },
    { title: "Product launch teaser", editor: "u_rahul", status: "approved", created: -14, deadline: -8, rounds: [[-9, 9]] },
    { title: "Instagram reel: Studio tour", editor: "u_rahul", status: "approved", created: -7, deadline: -2, rounds: [[-1, 9]] },
    { title: "Customer testimonial cut", editor: "u_priya", status: "approved", created: -21, deadline: -12, rounds: [[-16, 6], [-14, 7], [-12, 8]] },
    { title: "Podcast highlights #12", editor: "u_priya", status: "approved", created: -9, deadline: -2, rounds: [[-2, 8]] },
    { title: "Hiring announcement", editor: "u_arjun", status: "approved", created: -18, deadline: -10, rounds: [[-12, 6], [-10, 8]] },
    { title: "Explainer: How billing works", editor: "u_priya", status: "in_review", created: -6, deadline: 1, pendingSubmission: -0.2, extra: ["u_arjun"] },
    { title: "Q4 campaign hero video", editor: "u_arjun", status: "revisions", created: -10, deadline: -1, rounds: [[-1.5, 6]] },
    { title: "YouTube short: 3 editing tips", editor: "u_rahul", status: "editing", created: -3, deadline: 3 },
    { title: "Event recap montage", editor: "u_arjun", status: "editing", created: -8, deadline: -2 },
    { title: "Brand film script", editor: "u_priya", status: "scripting", created: -2, deadline: 9 },
    { title: "Behind the scenes series", editor: "u_rahul", status: "idea", created: -1, deadline: 15 },
  ];

  const library = createLibrarySeed(at);
  const punchy = library.styles[0];

  const videos: Video[] = specs.map((s, index) => {
    const videoId = `vid_${index + 1}`;
    const kpiSet = videoKpis();
    const submissions: Submission[] = [];
    const reviews: Review[] = [];

    const submit = (day: number, round: number) => {
      const sub: Submission = {
        id: id("sub"),
        round,
        link: `https://drive.google.com/file/d/demo-${videoId}-v${round}/view`,
        notes: round === 1 ? "First cut, ready for a look." : "Addressed the revision list.",
        linkRecognised: true,
        submittedBy: s.editor,
        submittedAt: at(day),
      };
      submissions.push(sub);
      return sub;
    };

    s.rounds?.forEach(([day, score], i) => {
      const sub = submit(day - 0.3, i + 1);
      const isLast = i === s.rounds!.length - 1;
      const decision = isLast && s.status === "approved" ? "approved" : "revisions";
      reviews.push({
        id: id("rev"),
        round: i + 1,
        submissionId: sub.id,
        reviewerId: i % 2 === 0 ? "u_admin" : "u_meera",
        createdAt: at(day),
        decision,
        ratings: kpiSet.map((k, j) => ({ kpiId: k.id, score: Math.min(10, Math.max(1, score + ((j + index) % 3) - 1)) })),
        feedback: decision === "approved" ? "Great work. Ship it." : "Good direction. Tighten the pacing and fix the audio levels.",
        comments: decision === "approved" ? [] : [{ id: id("tc"), timestamp: "00:42", text: "Audio is too low" }],
        improveKpiIds: decision === "approved" ? [] : [kpiSet[0].id, kpiSet[1].id, kpiSet[3].id],
        revisionChecklist:
          decision === "approved"
            ? []
            : ["Raise dialogue level at 00:42", "Trim the intro to under 5s", "Add SFX on transitions"].map((title) => ({
                id: id("ri"),
                title,
                done: !isLast,
              })),
      });
    });
    if (s.pendingSubmission !== undefined) submit(s.pendingSubmission, submissions.length + 1);

    const workDone = ["approved", "in_review", "revisions"].includes(s.status);
    return {
      id: videoId,
      title: s.title,
      description: "Cut a punchy, on-brand edit. Keep the hook inside the first three seconds.",
      status: s.status,
      primaryEditorId: s.editor,
      additionalEditorIds: s.extra ?? [],
      referenceLinks: ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
      styles: s.title.startsWith("YouTube short") ? [copyStyle(punchy, null, id("vstyle"))] : [],
      sopId: "sop_editing",
      sopName: "Video Editing SOP",
      checklist: editingSop(workDone),
      kpis: kpiSet,
      estimateMinutes: 480 + index * 90,
      deadline: at(s.deadline),
      createdAt: at(s.created),
      createdBy: "u_admin",
      approvedAt: s.status === "approved" ? reviews.at(-1)?.createdAt : undefined,
      submissions,
      reviews,
      history: [
        { id: id("hist"), at: at(s.created), actorId: "u_admin", kind: "created" as const, message: "Created the project and assigned the primary editor" },
        ...submissions.map((sub) => ({ id: id("hist"), at: sub.submittedAt, actorId: s.editor, kind: "submission" as const, message: `Submitted round ${sub.round}` })),
        ...reviews.map((r) => ({ id: id("hist"), at: r.createdAt, actorId: r.reviewerId, kind: "review" as const, message: r.decision === "approved" ? `Approved round ${r.round}` : `Requested revisions on round ${r.round}` })),
      ].sort((a, b) => a.at.localeCompare(b.at)),
    };
  });

  const user = (uid: string, name: string, title: string, role: Role, status: User["status"] = "approved"): User => ({
    id: uid,
    name,
    title,
    role,
    status,
    email: `${uid.slice(2)}@example.com`,
    joinedAt: at(status === "pending" ? -1 : -120),
  });

  return {
    version: SEED_VERSION,
    sessionUserId: null,
    users: [
      user("u_admin", "Aisha Khan", "Creative Director", "admin"),
      user("u_meera", "Meera Iyer", "Production Manager", "manager"),
      user("u_rahul", "Rahul Sharma", "Senior Video Editor", "editor"),
      user("u_priya", "Priya Nair", "Video Editor", "editor"),
      user("u_arjun", "Arjun Rao", "Motion Editor", "editor"),
      user("u_sana", "Sana Sheikh", "Junior Editor", "editor", "pending"),
    ],
    kpis,
    sops: [
      { id: "sop_editing", title: "Video Editing SOP", description: "Default pass for every long-form edit.", items: editingSop(), updatedAt: at(-30) },
      {
        id: "sop_short",
        title: "Short-form SOP",
        description: "Reels and Shorts.",
        items: [node("Hook", [node("Hook lands within 3 seconds")]), node("Captions", [node("Burn in captions"), node("Check safe zones")])],
        updatedAt: at(-12),
      },
    ],
    videos,
    ...library,
    ideas: [
      { id: "idea_1", title: "A day in the edit bay", description: "Follow one project from brief to export.", referenceLinks: [], status: "discussing", createdBy: "u_admin", createdAt: at(-5), comments: [{ id: "ic_1", authorId: "u_meera", body: "Could pair well with the hiring push.", createdAt: at(-4) }] },
      { id: "idea_2", title: "Before / after colour grade series", description: "Short comparisons for social.", referenceLinks: ["https://youtu.be/dQw4w9WgXcQ"], status: "approved", createdBy: "u_meera", createdAt: at(-8), comments: [] },
      { id: "idea_3", title: "Meme-style product explainer", description: "Low effort, high reach experiment.", referenceLinks: [], status: "backlog", createdBy: "u_admin", createdAt: at(-2), comments: [] },
    ],
  };
}
