import { beforeEach, describe, expect, it, vi } from "vitest";

// Public pages are prerendered and cached for everyone, so the signed-in visitor's own "My Account"
// destination comes from this endpoint. It must (a) return only a portal path, never profile data,
// (b) never be cached by a browser or shared cache, (c) stay out of search indexes, and (d) answer
// {href: null} for a visitor with no valid session.
const h = vi.hoisted(() => ({ user: null as null | { id: string; email: string; fullName: string; roles: string[] } }));

vi.mock("@/lib/portal/roles", async (orig) => ({
  ...(await orig<typeof import("@/lib/portal/roles")>()),
  getCurrentUser: async () => h.user,
}));

import { GET } from "./route";

describe("GET /api/portal/nav-destination", () => {
  beforeEach(() => {
    h.user = null;
  });

  it("returns href null when there is no signed-in user", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ href: null });
  });

  it.each([
    [["client"], "/portal/client"],
    [["staff"], "/admin"],
    [["client", "super_admin"], "/admin"],
    [["contractor"], "/portal/collaborator"],
    [["vendor"], "/portal/vendor"],
  ])("returns only the portal path for roles %j", async (roles, path) => {
    h.user = { id: "u-1", email: "someone@example.test", fullName: "Someone Private", roles };
    const res = await GET();
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({ href: path });
    // No profile data may ever travel in this response.
    expect(text).not.toContain("someone@example.test");
    expect(text).not.toContain("Someone Private");
    expect(text).not.toContain("u-1");
  });

  it("is never cached and never indexed", async () => {
    const res = await GET();
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(res.headers.get("x-robots-tag")).toBe("noindex");
  });
});
