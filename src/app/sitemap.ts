import type { MetadataRoute } from "next";
import { contentRepository } from "@/lib/content";
import type { LegalPageSlug } from "@/lib/content/types";

// robots.ts has always referenced this URL as the sitemap location, but
// no sitemap route ever existed until now — every crawler following
// that reference got a 404. Next.js's file-convention sitemap (this
// file) auto-generates /sitemap.xml with zero extra config.
const LEGAL_SLUGS: LegalPageSlug[] = ["privacy", "terms", "cookies", "booking"];

// lastModified is only emitted where a REAL modification date exists (Pulse articles).
// It used to be "now" for every URL, i.e. a date that changes on every crawl and tells
// search engines nothing; Google documents that it ignores untrustworthy lastmod values.
const STATIC_ROUTES = ["", "/about", "/about/founder", "/team", "/services", "/work", "/workshops", "/journal", "/book", "/crew-support"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ordiftstudios.com";

  const [services, portfolioProjects, journalPosts, workshops, instructors, authors, pulseArticles] = await Promise.all([
    contentRepository.getServices(),
    contentRepository.getPortfolioProjects(),
    contentRepository.getJournalPosts(),
    contentRepository.getWorkshops(),
    contentRepository.getInstructors(),
    contentRepository.getAuthors(),
    // Closure refinement (2026-08-25) — published-only (never draft/
    // inReview/archived; see pulseArticlesForSitemapQuery's own
    // comment). journalPost and pulseArticle share the /journal/[slug]
    // route, so entries are deduped against journalPost slugs below
    // rather than assuming the two document types' slugs never collide.
    contentRepository.getPulseArticleSlugsForSitemap(),
  ]);

  const entries: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES.map((path) => ({
      url: `${siteUrl}${path}`,
    })),
    ...LEGAL_SLUGS.map((slug) => ({
      url: `${siteUrl}/legal/${slug}`,
    })),
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}` })),
    // Image sitemap data (S12): only a published portfolio project's own hero photograph, already public on the page itself.
    // Never a query string, token or signed URL: anything that is not a plain https image address is left out.
    ...portfolioProjects.map((p) => {
      const hero = p.heroMedia?.type === "image" ? p.heroMedia.url : null;
      const images = hero && /^https:\/\/[^?#\s]+$/.test(hero) ? [hero] : [];
      return { url: `${siteUrl}/work/${p.slug}`, ...(images.length ? { images } : {}) };
    }),
    ...journalPosts.map((j) => ({ url: `${siteUrl}/journal/${j.slug}` })),
    ...pulseArticles
      .filter((a) => !journalPosts.some((j) => j.slug === a.slug)) // avoid a duplicate URL if a slug ever collides
      .map((a) => ({ url: `${siteUrl}/journal/${a.slug}`, ...(a.lastModified ? { lastModified: new Date(a.lastModified) } : {}) })),
    ...workshops.map((w) => ({ url: `${siteUrl}/workshops/${w.slug}` })),
    ...instructors.map((i) => ({
      url: `${siteUrl}/workshops/instructors/${i.slug}`,
    })),
    ...authors.map((a) => ({
      url: `${siteUrl}/journal/authors/${a.slug}`,
    })),
  ];

  return entries;
}
