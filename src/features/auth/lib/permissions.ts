import type { Role, User, Video } from "@/features/studio/lib/types";

/**
 * UI-level permission map.
 * BACKEND: these checks only hide controls. Every server action must re-check the
 * session role (and RLS should back it up) before touching data.
 */
export type Permission =
  | "projects:viewAll"
  | "projects:manage"
  | "reviews:manage"
  | "editors:viewAll"
  | "ideas:manage"
  | "sops:manage"
  | "styles:manage"
  | "learning:manage"
  | "kpis:manage"
  | "team:manage";

const MANAGER: Permission[] = ["projects:viewAll", "projects:manage", "reviews:manage", "editors:viewAll", "ideas:manage", "styles:manage", "learning:manage"];

const GRANTS: Record<Role, Permission[]> = {
  admin: [...MANAGER, "sops:manage", "kpis:manage", "team:manage"],
  // Managers run projects and reviews; no Admin accounts or global libraries.
  manager: MANAGER,
  editor: [],
};

export const can = (user: User, permission: Permission) => GRANTS[user.role].includes(permission);

/** Only the primary editor submits. */
export const canSubmit = (user: User, video: Video) =>
  video.primaryEditorId === user.id && video.status !== "in_review" && video.status !== "approved";

export const canWorkOn = (user: User, video: Video) =>
  video.primaryEditorId === user.id || video.additionalEditorIds.includes(user.id);

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", manager: "Manager", editor: "Editor" };
