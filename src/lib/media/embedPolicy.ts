// Which embedded players the site may actually show. This mirrors the
// `frame-src` list in next.config.ts (YouTube and Vimeo players). Any other
// address is blocked by the browser, which used to leave a blank white block
// on the page (and a console error) — see docs/seo/LIVE_SITE_FINDINGS_2026-12-05.md (L3).
// Widening the Content Security Policy is a separate security decision, so
// this file only decides what to DISPLAY; it never changes what is allowed.
const FRAMEABLE_HOSTS = new Set(["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"]);

export function isFrameableEmbed(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && FRAMEABLE_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

/** The plain host name to show beside a link to the original source (no "www."), or null for an unusable address. */
export function embedSourceLabel(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}
