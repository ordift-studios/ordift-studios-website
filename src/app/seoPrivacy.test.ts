import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/content", () => ({
  contentRepository: {
    getServices: async () => [{ slug: "photography" }],
    getPortfolioProjects: async () => [{ slug: "project-one" }],
    getJournalPosts: async () => [{ slug: "story-one" }],
    getWorkshops: async () => [{ slug: "workshop-one" }],
    getInstructors: async () => [{ slug: "instructor-one" }],
    getAuthors: async () => [{ slug: "author-one" }],
    getPulseArticleSlugsForSitemap: async () => [{ slug: "pulse-one", lastModified: "2026-08-25T10:00:00.000Z" }, { slug: "pulse-two" }],
  },
}));

import robots from "./robots";
import sitemap from "./sitemap";

const PRIVATE_ROOTS = ["/admin", "/portal", "/studio", "/g", "/api"];

describe("search-engine privacy", () => {
  it("robots.txt asks crawlers to stay out of every private area", () => {
    const rules = robots().rules as { disallow: string[] };
    for (const root of PRIVATE_ROOTS) expect(rules.disallow).toContain(root);
  });

  it("the sitemap never lists a private route, a token, a signed URL or a query string", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.length).toBeGreaterThan(10);
    for (const u of urls) {
      const path = new URL(u).pathname;
      for (const root of PRIVATE_ROOTS) expect(path === root || path.startsWith(`${root}/`)).toBe(false);
      expect(u).not.toMatch(/[?#]|token|signature|download/i);
    }
  });

  it("only emits lastModified where a real date exists", async () => {
    const entries = await sitemap();
    const withDate = entries.filter((e) => e.lastModified);
    expect(withDate.map((e) => e.url)).toEqual([expect.stringMatching(/\/journal\/pulse-one$/)]);
  });
});
