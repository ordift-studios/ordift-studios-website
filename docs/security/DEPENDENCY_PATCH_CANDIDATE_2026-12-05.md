# Dependency security patch candidate (5 Dec 2026) — LOCAL, not deployed

Branch `local/security-dependency-patch`, based on Production `main` 8abb0dc8. Nothing pushed, nothing deployed.

## Why
`npm audit --omit=dev` on Production main reported 42 vulnerabilities (3 critical, 22 high). The critical ones that reach the running site:
- **next 16.2.11** (exact pin): multiple advisories fixed by 16.5.0, including remote code execution in `next/og` `ImageResponse` (GHSA-vcvr-r3jv-pc5j, fixed 16.3.6; the site's OpenGraph and Twitter images use ImageResponse, src/lib/media/generateOgImage.tsx), image-optimisation SSRF (GHSA-cjq9-62q9-8jv4), cache poisoning (several), HttpOnly cookie exposure on Edge routes (GHSA-f3mh-rxg3-f5g2). Exposure on Vercel/Linux and with the custom image loader is lower than the worst-case wording, but several are not platform-specific, so this is treated as a priority patch.
- **@sentry/nextjs 10.70.0**: middleware bypass when a tunnel route is used (GHSA-mchm-gjx6-7h55; fixed 10.75.2). The site does not configure a tunnel route (to be confirmed before release).
- **zod 4.4.3**: memory exhaustion on oversized constrained collections (fixed 4.6.6).

## Changes
`next` 16.5.0 (exact), `eslint-config-next` 16.5.0, `@sentry/nextjs` ^10.78.0, `zod` ^4.6.7, plus `npm audit fix` (non-breaking, lock-file only). No application code changed.

## Result (local)
Audit: critical 3 -> 0; high 22 -> 10; total 42 -> 30. Remaining highs are transitive through the Sanity Studio/CLI and Vite tooling (`@sanity/cli`, `@module-federation/*`, `js-yaml`, `tar`, `smol-toml`, `ws`, `skills`); they need a Sanity upgrade (separate, larger change) and are mostly build/CLI-time.
Verification: `tsc` clean; ESLint 0 errors (11 pre-existing warnings); 452 test files / 6,849 tests pass; production build passes (Turbopack); local `next start` smoke test: /, /work, /services/photography, /opengraph-image (image/png), /twitter-image, /sitemap.xml, /robots.txt, /book, /connect, /portal/login, /studio, /api/health = 200, /admin = 307 to login; security headers and CSP present.

## Before release (needs Founder approval; not done)
1. Merge or cherry-pick onto the release branch; a Production deploy is a separate approval.
2. Confirm no Sentry tunnel route is configured (`tunnelRoute` in next.config.ts: none present in Production main).
3. After deploy, re-check the OG images, a booking page, login and one admin page.
4. Rollback: redeploy the previous Vercel deployment; the change is dependency-only.
