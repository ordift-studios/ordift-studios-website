# ORDIFT STUDIOS — SEO strategy, baseline and registers (1 Dec 2026)
Branch `local/seo-foundation` (from Production main 8abb0dc8). Local only; nothing published. Rankings are never guaranteed; every number below was measured on the date shown or is marked "not measured".

## 1. Baseline (read-only, 1 Dec 2026, live https://ordiftstudios.com)
| Area | Measured | Source |
|---|---|---|
| Canonical host | apex `https://ordiftstudios.com`; http→https 308; www→apex 308 | curl |
| robots.txt | Allow /; Disallow /admin /portal /studio /style-preview; sitemap declared | curl |
| Sitemap | 29 URLs (services 8, work 7, legal 4, about 2, workshops 2, journal 2, + home, team, book, crew-support); all had lastmod = crawl time; no images | curl |
| Pages checked (29 + private routes) | all 200; 1 `<h1>` on every page except the homepage (0); unique titles; descriptions present (70–294 chars); self-canonical everywhere | crawl, `seo_crawl.json` |
| Structured data | Organization + WebSite site-wide; Service (7 service pages), CreativeWork (portfolio), Article (journal), Event (workshops), WebPage (legal). No LocalBusiness, BreadcrumbList or ImageObject | crawl |
| Private routes | /portal, /admin → 307 to login; unknown URLs → 404 with `noindex, nofollow`; /g not deployed yet (404) | crawl |
| Response time | 0.7–2.0 s per page; HTML sent `cache-control: private, no-cache, no-store` (rendered per request, not edge-cached) | curl |
| Analytics / verification tags | none found in the homepage HTML (no GA4/GTM/Vercel analytics, no Google or Bing verification meta). A DNS-based Search Console verification cannot be seen from outside | curl |
| Legacy domain | `ordiftghana.com` answers 200 with a one-line "Coming Soon" page; no canonical, no redirect to ordiftstudios.com; mail MX still Google | curl, DNS |
| Public search presence | A web search for `site:ordiftstudios.com` and for the brand name returned no pages from the site (this search tool is not Google; it is evidence of weak discoverability, not an index report) | WebSearch |
| Core Web Vitals | **not measured**: the free PageSpeed API returned its shared daily-quota error; no field (CrUX) data seen | PSI |
| Search Console, Bing Webmaster, GA4, Google Business Profile | **not accessible**: need the Founder's Google sign-in (passkey) | — |

## 2. SEO audit register
| ID | Issue | Where | Evidence | Severity | Impact | Correction | Status | Verification | Extra cost |
|---|---|---|---|---|---|---|---|---|---|
| S1 | Homepage has no `<h1>` | `/` | 0 `<h1>` in live HTML | Medium (defect) | weakest page lacks its main heading | visually hidden h1 (brand + what it does) | **Done locally** | local crawl: 1 h1; unit/regression suite green | 0 |
| S2 | Sitemap lastmod always "now" | `/sitemap.xml` | 29/29 equal crawl time | Low (defect) | crawlers learn to ignore lastmod | emit lastmod only where real (Pulse) | **Done locally** | test; local sitemap 29 URLs, 1 lastmod | 0 |
| S3 | robots lacks guest-gallery and API roots | `/robots.txt` | live rules | Low | belt-and-braces only | add /g and /api (NOT a security control) | **Done locally** | test; local robots | 0 |
| S4 | No search-engine ownership/measurement visible | whole site | no verification tags, no analytics | High (blind) | cannot see impressions, queries, indexing | verify Search Console + Bing (DNS or meta, token from Founder); decide analytics | Needs Founder sign-in | Search Console shows property verified | 0 |
| S5 | Pages not edge-cached | all public pages | `no-store`, TTFB up to 2 s | High (Core Web Vitals risk) | slower LCP/INP, weaker ranking signal | test ISR/static for public marketing pages; keep portal dynamic | Proposed (needs a measured trial) | lab + PSI before/after | 0 (reduces function use) |
| S6 | Core Web Vitals unknown | public pages | PSI quota | Medium | unknown | run PSI/Lighthouse with a key or via Search Console report | Pending | scores recorded | 0 |
| S7 | Legacy domain ordiftghana.com is a stub | domain | 200 "Coming Soon" | Medium | brand dilution, risk of competing result | 301 to ordiftstudios.com at the DNS/registrar (Squarespace) after impact check | Needs approval (DNS) | redirect test | 0 |
| S8 | Curated third-party Pulse news is indexable and in the sitemap with Article schema | `/journal/<third-party>` | 5 articles, Aug 2026 | Medium (risk) | thin/duplicate-content and attribution risk next to original work | review originality/attribution; noindex or exclude aggregated items; keep original editorials | Decision | crawl shows noindex on those | 0 |
| S9 | No Google Business Profile evidence | local | no listing found | High (local) | no map-pack eligibility | check eligibility; claim/create ONE profile (see §8) | Needs Founder | profile verified | 0 |
| S10 | Long/short meta descriptions | work pages 215–294 chars; services 76–93 chars | crawl | Low | truncated or weak snippets | edit SEO fields in the CMS to ~120–155 chars | Proposed | crawl | 0 |
| S11 | No LocalBusiness/Breadcrumb/ImageObject data | site | crawl | Low–Medium | missed enhancements (Breadcrumb is supported; LocalBusiness needs a real address/service-area) | add BreadcrumbList; LocalBusiness only after the eligibility decision | Proposed | Rich Results Test | 0 |
| S12 | No image sitemap / image data | portfolio | sitemap | Low | slower image discovery | add hero/gallery images to sitemap entries; descriptive alt/captions in CMS | Optional | sitemap validation | 0 |
| S13 | No Arabic content or hreflang | site | crawl | Opportunity | misses Arabic searches | professional translation of key pages + hreflang (never machine-only) | Decision | hreflang test | translation fee |
| S14 | /api/health is public | `/api/health` | 200 | Info | none | leave; now disallowed in robots | Done (robots) | — | 0 |
Positives verified: single apex canonical, HTTPS, self-canonicals, unique titles, 404 pages noindexed, admin/portal protected by login redirects, rich Service/CreativeWork/Article/Event schema already present.

## 3. Keywords and competitors (evidence limits)
Real search-volume data needs Google Ads Keyword Planner (account) or paid tools: **not available and not purchased**. Plan: use Search Console (free) from day one, Google Trends (free, manual) for seasonality, and live-result inspection. Competitor sample from one search on 1 Dec 2026: directories (Shootday, Sortlist, Clutch, Qatar Living, Wezoree, Arabia Weddings) and studios (Triangles Studio, redHORN, Dow Studios, Photoart Studio). Their pages are listings or generic service pages; the gap to exploit with honest content is **original runway/event editorial from real shows** (e.g. Doha Fashion Show 2026) with credits and process.
Before targeting any service, confirm it is within the company's registered activities and licences (Qatar CR 254551 activity list and any media/photography permit): **not verified here; Founder decision**.
| Cluster | English | Arabic | Intent | Target page |
|---|---|---|---|---|
| Core | photographer in Doha; professional photographer Qatar; photography services Qatar | مصور فوتوغرافي في الدوحة؛ خدمات التصوير في قطر | commercial | `/services/photography` |
| Fashion/runway | fashion photographer Doha; runway photographer Qatar; luxury fashion photography Qatar | مصور أزياء الدوحة؛ تصوير عروض الأزياء قطر | commercial/inspiration | portfolio `/work/dhl-fashion-collective-2026` + new editorials; later a dedicated fashion/runway page if content depth justifies |
| Events | event photographer Qatar | مصور فعاليات قطر | commercial | `/services/photography` (events section) |
| Corporate | corporate photographer Doha; professional headshots Doha | تصوير شركات الدوحة؛ صور شخصية احترافية | commercial | `/services/photography` (corporate/headshots section) |
| Portrait/wedding | portrait photographer Doha; wedding photographer Qatar | مصور بورتريه الدوحة؛ مصور زفاف قطر | commercial | portfolio case studies (christening, wedding) |
| Commercial/product | commercial photography Qatar; product photographer Doha | تصوير تجاري قطر؛ تصوير منتجات الدوحة | commercial | `/services/photography` until real product work exists |
Rule: one primary intent per URL; supporting pages link up to the service page; no near-duplicate city pages.

## 4. Implemented locally (branch `local/seo-foundation`)
S1, S2, S3 with 3 regression tests (robots covers private roots; sitemap never lists private/token/query URLs; lastmod only where real). Verification: `tsc` clean, ESLint clean, **453 test files / 6,852 tests pass**, local crawl on loopback (h1 0→1; robots +2 rules; sitemap 29 URLs, lastmod 29→1). Production build and visual check pending release step (the dev server holds the build folder).
Private-data protection already in place and re-verified: login redirects, `noindex, nofollow` 404s; gallery branch adds `noindex`, `no-store`, `no-referrer` headers on `/g/*` and skips browser Sentry there.

## 5. Pulse editorial calendar (90 days; quality over volume, 1 original piece every 2 weeks, max 6 + 2 guides)
| Wk | Piece | Intent / keywords | Source and rights check |
|---|---|---|---|
| 1–2 | Beyond the Runway: Doha Fashion Show 2026 (flagship) | runway photographer Qatar | designer/model consent per photo; organiser credit |
| 3–4 | Behind the scenes: how a 2-night runway shoot is planned | fashion photography Doha | own process; no client data |
| 5–6 | Preparing for a professional headshot session (guide) | professional headshots Doha | original guide |
| 7–8 | Corporate event photography: what to brief | event photographer Qatar | original; no client names without consent |
| 9–10 | Portrait session preparation: wardrobe and light | portrait photographer Doha | original |
| 11–12 | Formula 1 Qatar Grand Prix 2026: a volunteer's story (only if permissions confirmed) | personal experience | **blocked until permissions confirmed** |
| 13 | Quarter review + Qatar creative-industry round-up | brand | cite public sources |
Each piece needs: search intent, primary/supporting keywords, SEO title ≤60 and description ≤155 chars, slug, cover, captions and alt text, Article/ImageObject data, internal links to service and portfolio pages, one enquiry call to action, publication-rights check. No mass-produced posts.

## 6. Google Business Profile and local plan (Founder approval needed for any listing)
Check first whether a profile exists (sign-in). Eligibility depends on a genuine address/service area; **do not publish a home or ineligible address**; if no public premises, use a service-area business (hide address). Name exactly "ORDIFT STUDIOS"; primary category Photographer (plus Videographer if licensed); service area Doha/Qatar; website `https://ordiftstudios.com`; consistent name/phone across site, social and directories; photos only from cleared portfolio; ask genuine clients for reviews (never incentivised or fake). One profile only.

## 7. White-hat authority plan (no emails sent without approval)
Credits and links from designers, models, organisers and venues featured in published work (ask for a credit link to the published article); real client reviews after delivery; submit to reputable free creative/photographer directories; share Pulse pieces with the people featured; Qatar creative publications and photography communities by genuine pitch. Never buy links, never exchange reviews, never fake endorsements.

## 8. Analytics, privacy and dashboard
Search Console and Bing Webmaster (free; verify via DNS or meta tag the Founder supplies). Analytics: only if consent and privacy text are updated; prefer Search Console + Vercel/server-side counts; never send guest-gallery tokens (fragment links are already never sent to servers), emails or financial data to any analytics script; exclude `/g`, `/portal`, `/admin`. Admin "SEO & Marketing" area: **feasible and cheap** as a read-only page that caches Search Console API results (free) once per day on view; no new database or background jobs; until API access exists, a manual monthly sheet. Not built yet (needs the Search Console connection).

## 9. 90-day roadmap and targets (targets, not guarantees)
Phase 1 (wk 1–2): verify Search Console/Bing, baseline CWV, ship S1–S3, fix S10. Phase 2 (wk 3–6): GBP, service-page depth, flagship editorial, image alt/captions, decide S5/S7/S8. Phase 3 (wk 7–10): two guides, credits and genuine reviews. Phase 4 (wk 11–13): review, conversion tuning.
Targets by day 90: brand query shows the site on page 1 (branded); ≥25 public pages indexed; first non-branded impressions in Search Console; ≥ 6 original articles; ≥ 3 genuine external mentions; CWV "good" on mobile for the homepage and top service page; enquiries from organic tracked (target: 3–5, not guaranteed).
Monthly review (Founder, 20 min): impressions, clicks, CTR, average position (top 10 queries), pages indexed, CWV status, top pages, Pulse pieces published, new genuine mentions/reviews, enquiries by source, next month's three actions.

## 10. Cost and governance
Recurring cost of everything above: USD 0 (free tools only). Image work: derive web copies once at publication, no extra transformations (Vercel image optimisation not used today). Hosting compliance (Vercel Pro) is separate. No ads, subscriptions or link purchases. Production steps, each separately approved: merge branch, deploy, DNS redirect (S7), noindex decisions (S8), verification tags.
