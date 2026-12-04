/** Only YouTube and Drive links can be embedded; anything else opens in a new tab. */
export function videoEmbed(link: string): { embedUrl: string; thumbnailUrl?: string } | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "");
  let youtubeId: string | null | undefined;
  if (host === "youtu.be") youtubeId = url.pathname.split("/")[1];
  else if (host === "youtube.com" || host === "m.youtube.com") {
    youtubeId = url.searchParams.get("v") ?? url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
  }
  if (youtubeId && /^[\w-]{6,20}$/.test(youtubeId)) {
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}`,
      thumbnailUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    };
  }
  const driveId = host === "drive.google.com" ? url.pathname.match(/^\/file\/d\/([\w-]+)/)?.[1] : undefined;
  return driveId ? { embedUrl: `https://drive.google.com/file/d/${driveId}/preview` } : null;
}
