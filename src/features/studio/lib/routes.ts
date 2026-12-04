/** Top-level segments owned by the studio app. Add new ones here. */
const STUDIO_SEGMENTS = new Set([
  "dashboard",
  "videos",
  "reviews",
  "sops",
  "kpis",
  "editors",
  "leaderboard",
  "ideas",
  "styles",
  "learning",
  "team",
  "login",
  "signup",
  "pending-approval",
]);

export const isStudioPath = (pathname: string) => STUDIO_SEGMENTS.has(pathname.split("/")[1] ?? "");
