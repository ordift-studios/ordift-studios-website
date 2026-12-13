import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import { PUBLIC_ALIAS_REDIRECTS } from "./src/lib/seo/aliasRedirects";

// Baseline security headers — Next.js and Vercel don't set these by
// default.
const SECURITY_HEADERS = [
  // Blocks this site from being framed by another origin (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Stops browsers from MIME-sniffing a response away from its declared Content-Type.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Sends only the origin (not the full URL/path) as a Referer header on cross-origin requests.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disables browser features this site never uses.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Tier 1 Hardening (2026-09-06). Conservative initial rollout — 1 day,
  // not the eventual 2-year/preload target — deliberately chosen so a
  // mistake is self-correcting within 24 hours rather than committing
  // real visitors' browsers to HTTPS-only for years on the first try.
  // includeSubDomains verified safe immediately before this change:
  // `vercel domains inspect ordiftstudios.com` confirms exactly three
  // subdomains (apex, www, staging), all on this same Vercel project,
  // all Vercel-managed HTTPS — no plain-HTTP subdomain exists. No
  // `preload` — that's a separate, much less reversible future decision,
  // not part of this batch.
  { key: "Strict-Transport-Security", value: "max-age=86400; includeSubDomains" },
];

// TD-004 CSP (see PRODUCTION_READINESS_RECONCILIATION.md §16.4).
// Deliberately not nonce-based — that would force every page onto
// dynamic rendering, which is a separate, bigger decision than "add a
// CSP." Ran in Report-Only mode first (2026-08-13) with zero
// violations found across every route/embed/auth flow; promoted to
// enforcing mode on staging (2026-08-15), then extended to Production
// (2026-08-16) after that same validation. Gated to SITE_ENV in
// {"staging", "production"} below — any other value (e.g. local dev)
// keeps the prior no-CSP behavior.
function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

function buildCsp(directives: Record<string, (string | null)[]>): string {
  return Object.entries(directives)
    .map(([directive, sources]) => `${directive} ${sources.filter((s): s is string => Boolean(s)).join(" ")}`)
    .join("; ");
}

const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";
const SANITY_MEDIA_ORIGIN = "https://cdn.sanity.io";
// Sanity's own host-communication "bridge" script for Studio, loaded
// from a hashed filename (bridge-<hash>.js) — found as a genuine
// Report-Only violation on /studio; /studio-only, not needed elsewhere.
const SANITY_BRIDGE_ORIGIN = "https://core.sanity-cdn.com";

// The rate card builder renders its PDF in the browser. Verified one permission at a time in a real browser against a production-mode build (removing any
// one of them breaks the PDF):
//   - script-src 'wasm-unsafe-eval' — @react-pdf's layout engine (yoga-layout) compiles an inlined WebAssembly module. This permits WebAssembly only;
//                                     it does NOT permit eval() / new Function() (that would be 'unsafe-eval', which is never added).
//   - worker-src blob:              — pdfkit's compression (fflate) runs in a blob: Web Worker.
//   - frame-src blob:               — the preview is a blob: PDF shown in an iframe.
// connect-src is deliberately NOT widened: the engine also tries to fetch its WebAssembly from a data: URL, is refused, and falls back to compiling it directly.
// All three are granted ONLY on /admin/pricing/rate-card (see headers() below) — never site-wide.
const RATE_CARD_ROUTE = "/admin/pricing/rate-card";

function enforcingCsp(): { main: string; studio: string; rateCard: string } | null {
  // Enforcing mode applies to both staging and Production builds.
  // Anything else (local dev, a future third SITE_ENV value) falls
  // through to the SECURITY_HEADERS-only behavior below, unchanged.
  if (process.env.SITE_ENV !== "staging" && process.env.SITE_ENV !== "production") return null;

  // Built from the actual per-environment config, not hardcoded —
  // staging and Production have distinct Supabase projects and Sentry
  // DSNs (confirmed earlier in this engagement), so a literal string
  // here would silently be wrong the moment this pattern is ever
  // reused for Production.
  const supabaseOrigin = originOf(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseWsOrigin = supabaseOrigin?.replace(/^https:/, "wss:") ?? null;
  const sentryOrigin = originOf(process.env.NEXT_PUBLIC_SENTRY_DSN);

  const sharedConnectSrc = ["'self'", supabaseOrigin, supabaseWsOrigin, sentryOrigin, TURNSTILE_ORIGIN];

  const buildMainCsp = (pdfEngine: boolean) => buildCsp({
    "default-src": ["'self'"],
    // No nonce (out of scope for this pass) — 'unsafe-inline' is the
    // documented Next.js fallback for a static, non-nonce CSP. Kept
    // deliberately so this Report-Only pass surfaces genuinely missing
    // third-party origins rather than drowning in expected violations
    // from Next's own inline hydration scripts.
    "script-src": ["'self'", "'unsafe-inline'", pdfEngine ? "'wasm-unsafe-eval'" : null, TURNSTILE_ORIGIN],
    "style-src": ["'self'", "'unsafe-inline'"],
    // supabaseOrigin (2026-08-24, Meet the Team) — the staff-portraits
    // Storage bucket serves public portrait images from the Supabase
    // project origin, same as Sanity's own CDN does for every other
    // real image on the site. Found live: without this, the browser
    // itself (not a code bug) silently blocks every portrait <img>/
    // next/image request — no onLoad/onError signal reaches the
    // component, which is why the admin preview and the public
    // carousel both rendered as a permanently blank area rather than a
    // visible error.
    "img-src": ["'self'", "data:", "blob:", SANITY_MEDIA_ORIGIN, supabaseOrigin],
    "media-src": ["'self'", SANITY_MEDIA_ORIGIN],
    "font-src": ["'self'"],
    "connect-src": sharedConnectSrc,
    // Turnstile's own challenge iframe, plus the two embed providers
    // portfolio/journal gallery items actually use today (TD-004
    // investigation: the schema's embed field is freeform, so this is
    // a known, separately-tracked gap, not solved here).
    ...(pdfEngine ? { "worker-src": ["'self'", "blob:"] } : {}),
    "frame-src": ["'self'", pdfEngine ? "blob:" : null, TURNSTILE_ORIGIN, "https://www.youtube.com", "https://www.youtube-nocookie.com", "https://player.vimeo.com"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    // Mirrors the existing X-Frame-Options: SAMEORIGIN.
    "frame-ancestors": ["'self'"],
  });
  const mainCsp = buildMainCsp(false);

  const sanityApiOrigin = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
    ? "https://api.sanity.io https://*.api.sanity.io"
    : "https://api.sanity.io";
  const sanityApiWsOrigin = sanityApiOrigin
    .split(" ")
    .map((o) => o.replace(/^https:/, "wss:"))
    .join(" ");

  const studioCsp = buildCsp({
    "default-src": ["'self'"],
    // No 'unsafe-eval' added preemptively — if Studio's own tooling
    // needs it, that will show up as an observed script-src violation
    // (see regression report) rather than being assumed here.
    // SANITY_BRIDGE_ORIGIN: confirmed genuine Report-Only violation —
    // Studio loads its host-communication bridge script from here.
    "script-src": ["'self'", "'unsafe-inline'", SANITY_BRIDGE_ORIGIN],
    // Sanity's @sanity/ui runs on styled-components, which injects
    // inline <style> tags with no CSP nonce support — this directive
    // is expected to need 'unsafe-inline' permanently on this route,
    // not just during Report-Only.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", SANITY_MEDIA_ORIGIN],
    "media-src": ["'self'", SANITY_MEDIA_ORIGIN],
    "font-src": ["'self'"],
    "connect-src": [...sharedConnectSrc, sanityApiOrigin, sanityApiWsOrigin],
    "frame-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'self'"],
  });

  return { main: mainCsp, studio: studioCsp, rateCard: buildMainCsp(true) };
}

const nextConfig: NextConfig = {
  // Tier 1 Hardening (2026-09-06) — minor info-disclosure hygiene; stops
  // Next.js from sending the X-Powered-By: Next.js response header.
  poweredByHeader: false,
  // The issued-quotation PDF route reads the letterhead image and its three contact icons from public/ with a path built at run time, which the build's static file tracing cannot see:
  // without this, a deployed copy of the route would silently print the quotation WITHOUT its letterhead (found by inspecting the build trace, 2026-11-08). Listing them makes them part of that route's bundle.
  outputFileTracingIncludes: {
    "/admin/pricing/quotations/*/document": ["./public/brand/os-letterhead-base.jpg", "./public/brand/letterhead-icons/*.png", "./public/fonts/pdf/*"],
  },
  // /portfolio and /contact used to 404 — see src/lib/seo/aliasRedirects.ts.
  async redirects() {
    return PUBLIC_ALIAS_REDIRECTS;
  },
  async headers() {
    const csp = enforcingCsp();
    const mainHeaders = csp
      ? [...SECURITY_HEADERS, { key: "Content-Security-Policy", value: csp.main }]
      : SECURITY_HEADERS;
    const studioHeaders = csp
      ? [...SECURITY_HEADERS, { key: "Content-Security-Policy", value: csp.studio }]
      : SECURITY_HEADERS;
    const rateCardHeaders = csp
      ? [...SECURITY_HEADERS, { key: "Content-Security-Policy", value: csp.rateCard }]
      : SECURITY_HEADERS;
    // Exactly one CSP header must apply to any path (two would be intersected). The lookahead excludes only the exact rate card route and its sub-paths,
    // so a look-alike such as /admin/pricing/rate-cards still falls under the main rule.
    return [
      { source: `/((?!studio|${RATE_CARD_ROUTE.slice(1)}(?:/|$)).*)`, headers: mainHeaders },
      // ":path*" also matches the bare route itself (zero further segments) — a separate exact-path rule would send a second, intersecting CSP header.
      { source: `${RATE_CARD_ROUTE}/:path*`, headers: rateCardHeaders },
      { source: "/studio", headers: studioHeaders },
      { source: "/studio/:path*", headers: studioHeaders },
    ];
  },
  images: {
    // Every real image on the site is Sanity-hosted (see
    // src/components/media/ResponsiveImage.tsx). Resizing is configured
    // here as a global custom loader — rather than a per-instance
    // `loader` prop — because ResponsiveImage is a Server Component and
    // this Next.js version requires custom loader functions to cross
    // the Client Component boundary (loaderFile itself is `"use
    // client"`; see src/lib/media/sanityLoader.ts). Swapping CDNs later
    // still means replacing that one file, not touching any page.
    loader: "custom",
    loaderFile: "./src/lib/media/sanityLoader.ts",
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

// Wraps the config to upload source maps to Sentry at build time —
// silently skips that step if SENTRY_AUTH_TOKEN isn't set (e.g. local
// dev, or before the org/project/token are configured), so this is
// safe to leave on unconditionally rather than gating it separately.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true,
  widenClientFileUpload: true,
  webpack: {
    treeshake: { removeDebugLogging: true },
    automaticVercelMonitors: false,
  },
});
