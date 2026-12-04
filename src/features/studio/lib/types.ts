// Domain model for the studio app. These mirror the tables in /db/migrations,
// so the backend step is mostly "replace the mock store with queries".

import type { JSONContent } from "@tiptap/core";

export type RichContent = JSONContent;

export type Role = "admin" | "manager" | "editor";
export type AccountStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  title: string;
  role: Role;
  status: AccountStatus;
  joinedAt: string;
}

export const VIDEO_STATUSES = [
  "idea",
  "scripting",
  "editing",
  "in_review",
  "revisions",
  "approved",
] as const;
export type VideoStatus = (typeof VIDEO_STATUSES)[number];

export interface Kpi {
  id: string;
  name: string;
  archived: boolean;
}

/** Copy of a library KPI taken at assignment time. Never re-read from the library. */
export interface VideoKpi {
  id: string;
  libraryKpiId?: string;
  name: string;
  important: boolean;
}

export interface ChecklistNode {
  id: string;
  title: string;
  required: boolean;
  /** Only meaningful on leaves; parents derive completion from their children. */
  done: boolean;
  children: ChecklistNode[];
}

export interface Sop {
  id: string;
  title: string;
  description: string;
  items: ChecklistNode[];
  updatedAt: string;
}

export interface Submission {
  id: string;
  round: number;
  link: string;
  notes: string;
  linkRecognised: boolean;
  submittedBy: string;
  submittedAt: string;
}

export interface TimestampComment {
  id: string;
  timestamp: string;
  text: string;
}

export interface RevisionItem {
  id: string;
  title: string;
  done: boolean;
}

export type ReviewDecision = "approved" | "revisions";

export interface Review {
  id: string;
  round: number;
  submissionId: string;
  reviewerId: string;
  createdAt: string;
  decision: ReviewDecision;
  ratings: { kpiId: string; score: number }[];
  feedback: string;
  comments: TimestampComment[];
  improveKpiIds: string[];
  revisionChecklist: RevisionItem[];
}

export const STYLE_FORMATS = ["long_form", "short_form", "ad"] as const;
export type StyleFormat = (typeof STYLE_FORMATS)[number];

export interface StyleReference {
  id: string;
  kind: "image" | "video";
  title: string;
  /** Why this is a good example. */
  caption: string;
  tags: string[];
  /** Uploaded image. BACKEND: Neon Object Storage key. */
  imageKey?: string;
  /** Demo placeholder artwork only. */
  imageUrl?: string;
  /** Videos are links, never uploads. */
  videoUrl?: string;
  /** Editors suggest; admins and managers approve. */
  status: "approved" | "suggested";
  addedBy: string;
  createdAt: string;
}

export interface Style {
  id: string;
  name: string;
  format: StyleFormat;
  summary: string;
  guide: RichContent;
  doList: string[];
  avoidList: string[];
  tags: string[];
  sopId?: string;
  references: StyleReference[];
  updatedAt: string;
}

/** Copy of a style taken when it was attached to a video. Never re-read from the library. */
export interface VideoStyle {
  id: string;
  styleId: string;
  name: string;
  format: StyleFormat;
  summary: string;
  guide: RichContent;
  doList: string[];
  avoidList: string[];
  references: StyleReference[];
  /** True when only some references were picked. */
  partial: boolean;
  openedBy: { userId: string; at: string }[];
}

export interface LessonStep {
  id: string;
  title: string;
  docId?: string;
  styleId?: string;
}

export interface LearningDoc {
  id: string;
  kind: "note" | "lesson";
  title: string;
  summary: string;
  content: RichContent;
  /** Ordered path, lesson plans only. */
  steps: LessonStep[];
  tags: string[];
  createdBy: string;
  updatedAt: string;
}

export interface HistoryEvent {
  id: string;
  at: string;
  actorId: string;
  message: string;
  kind: "created" | "assignment" | "status" | "checklist" | "submission" | "review" | "style";
}

export interface Video {
  id: string;
  title: string;
  description: string;
  status: VideoStatus;
  primaryEditorId: string;
  additionalEditorIds: string[];
  referenceLinks: string[];
  styles: VideoStyle[];
  sopId?: string;
  sopName: string;
  checklist: ChecklistNode[];
  kpis: VideoKpi[];
  estimateMinutes: number;
  deadline: string;
  createdAt: string;
  createdBy: string;
  approvedAt?: string;
  submissions: Submission[];
  reviews: Review[];
  history: HistoryEvent[];
}

export const IDEA_STATUSES = [
  "backlog",
  "discussing",
  "approved",
  "rejected",
  "converted",
] as const;
export type IdeaStatus = (typeof IDEA_STATUSES)[number];

export interface IdeaComment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  referenceLinks: string[];
  status: IdeaStatus;
  createdBy: string;
  createdAt: string;
  comments: IdeaComment[];
  videoId?: string;
}

export interface StudioState {
  version: number;
  sessionUserId: string | null;
  users: User[];
  kpis: Kpi[];
  sops: Sop[];
  videos: Video[];
  ideas: Idea[];
  styles: Style[];
  docs: LearningDoc[];
}
