// Public pages that are prerendered and served from the shared cache to every visitor (see the route table printed by `next build`).
// For these paths proxy.ts must NOT run the Supabase session refresh: that step can attach a Set-Cookie header carrying a visitor's refreshed
// session token to the response, and a cacheable page must never carry anything visitor-specific. These pages show no per-visitor data
// (the signed-in "My Account" link is resolved afterwards by GET /api/portal/nav-destination, which is private and uncached).
//
// Keep this list in step with the build's route table: a path listed here that is NOT prerendered only loses a session refresh on a page that
// is rendered per request anyway (the page's own session read still works); a prerendered path that is missing here only keeps today's
// behaviour (session refresh runs). Never add /portal/**, /admin/**, /api/**, /book, /g/** or any page that reads the visitor.
const EXACT = new Set(["/", "/about", "/about/founder", "/careers", "/services", "/team", "/portal/forgot-password", "/portal/reset-password"]);
const ONE_SEGMENT_UNDER = ["/services/", "/work/", "/journal/", "/legal/", "/workshops/"];

export function isPrerenderedPublicPath(pathname: string): boolean {
  const p = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (EXACT.has(p)) return true;
  return ONE_SEGMENT_UNDER.some((prefix) => p.startsWith(prefix) && p.length > prefix.length && !p.slice(prefix.length).includes("/"));
}
