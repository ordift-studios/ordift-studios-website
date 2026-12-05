import { describe, expect, it } from "vitest";
import { PUBLIC_ALIAS_REDIRECTS } from "./aliasRedirects";

// Real public routes the aliases may point at.
const REAL_TARGETS = [/^\/work(\/:slug)?$/, /^\/book\?service=general$/];

describe("public alias redirects", () => {
  it("covers the addresses a visitor is most likely to type", () => {
    const sources = PUBLIC_ALIAS_REDIRECTS.map((r) => r.source);
    expect(sources).toEqual(expect.arrayContaining(["/portfolio", "/contact"]));
  });

  it("only points at real public pages", () => {
    for (const r of PUBLIC_ALIAS_REDIRECTS) {
      expect(REAL_TARGETS.some((re) => re.test(r.destination))).toBe(true);
    }
  });

  it("never captures a private or existing area, and never loops", () => {
    for (const r of PUBLIC_ALIAS_REDIRECTS) {
      expect(r.source).not.toMatch(/^\/(admin|portal|studio|g|api|work|book|services)(\/|$)/);
      expect(r.destination.split("?")[0].replace("/:slug", "")).not.toBe(r.source.replace("/:slug", ""));
    }
  });

  it("is temporary so it can be changed later", () => {
    for (const r of PUBLIC_ALIAS_REDIRECTS) expect(r.permanent).toBe(false);
  });

  it("has unique sources", () => {
    const s = PUBLIC_ALIAS_REDIRECTS.map((r) => r.source);
    expect(new Set(s).size).toBe(s.length);
  });
});
