// Public address aliases. Visitors (and people typing from memory at a
// networking event) often try /portfolio or /contact; the real pages are
// /work (labelled "Portfolio" in the menu) and /book?service=general (the
// menu's "Contact" target). Without these, both returned a 404 (found live
// 2026-12-05). Temporary (307) rather than permanent redirects on purpose:
// these addresses never held content, so there is nothing to consolidate
// for search engines, and a temporary redirect stays easy to change if a
// dedicated /contact page is built later.

export type AliasRedirect = { source: string; destination: string; permanent: false };

export const PUBLIC_ALIAS_REDIRECTS: AliasRedirect[] = [
  { source: "/portfolio", destination: "/work", permanent: false },
  { source: "/portfolio/:slug", destination: "/work/:slug", permanent: false },
  { source: "/contact", destination: "/book?service=general", permanent: false },
  { source: "/contact-us", destination: "/book?service=general", permanent: false },
];
