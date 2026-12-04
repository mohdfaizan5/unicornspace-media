const KNOWN_HOSTS = ["drive.google.com", "docs.google.com", "youtube.com", "m.youtube.com", "youtu.be"];

/** Soft check only: an unrecognised link warns but never blocks submission. */
export function isDriveOrYouTubeLink(value: string): boolean {
  try {
    return KNOWN_HOSTS.includes(new URL(value.trim()).hostname.replace(/^www\./, ""));
  } catch {
    return false;
  }
}
