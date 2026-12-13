import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

// A cacheable page must never carry a visitor's session cookie. The session refresh (which can emit Set-Cookie) must not run for prerendered
// public pages, and must still run everywhere a session matters.
const h = vi.hoisted(() => ({ calls: [] as string[] }));

vi.mock("@/lib/supabase/middleware", () => ({
  updateSession: async (req: { nextUrl: { pathname: string } }) => {
    h.calls.push(req.nextUrl.pathname);
    const response = NextResponse.next();
    response.cookies.set("sb-test-auth-token", "REFRESHED-SESSION-TOKEN");
    return { response, user: { id: "u-1" }, supabase: {} };
  },
}));

import { proxy } from "./proxy";

const req = (path: string, cookie = "sb-test-auth-token=old") => new NextRequest(`https://ordiftstudios.com${path}`, { headers: { cookie } });

describe("proxy session refresh vs shared caching", () => {
  beforeEach(() => {
    h.calls.length = 0;
    delete process.env.LAUNCH_HOLDING_PAGE;
    delete process.env.SITE_ENV;
  });

  it.each(["/", "/about", "/services/photography", "/work/baby-christening", "/legal/privacy", "/careers"])("does not refresh or set a session cookie on %s", async (p) => {
    const res = await proxy(req(p));
    expect(h.calls).toEqual([]);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it.each(["/book", "/admin", "/portal/client", "/api/portal/nav-destination", "/work", "/crew-support"])("still refreshes the session on %s", async (p) => {
    const res = await proxy(req(p));
    expect(h.calls).toEqual([p]);
    expect(res.headers.get("set-cookie")).toContain("sb-test-auth-token");
  });

  it("keeps the session step when the launch holding page is on (its staff bypass needs it)", async () => {
    process.env.LAUNCH_HOLDING_PAGE = "true";
    await proxy(req("/about"));
    expect(h.calls).toEqual(["/about"]);
  });
});
