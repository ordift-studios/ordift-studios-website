import { describe, expect, it } from "vitest";
import { isPrerenderedPublicPath } from "./prerenderedPublicPaths";

describe("isPrerenderedPublicPath", () => {
  it.each(["/", "/about", "/about/founder", "/careers", "/services", "/team", "/services/photography", "/work/dhl-fashion-collective-2026", "/work/photography", "/journal/some-story", "/legal/privacy", "/workshops/portrait-lighting-workshop", "/legal/privacy/"])(
    "treats %s as a shared-cache page",
    (p) => expect(isPrerenderedPublicPath(p)).toBe(true),
  );

  it.each([
    "/book",
    "/work",
    "/journal",
    "/workshops",
    "/admin",
    "/admin/payments",
    "/portal",
    "/portal/client",
    "/portal/login",
    "/portal/forgot-password",
    "/portal/reset-password",
    "/portal/claim/abc",
    "/api/portal/nav-destination",
    "/api/payments/webhook/paystack",
    "/g/abc",
    "/legal/sign/some-token",
    "/journal/authors/someone",
    "/workshops/instructors/someone",
    "/work/",
    "/studio",
    "/crew-support",
  ])("never treats %s as a shared-cache page", (p) => expect(isPrerenderedPublicPath(p)).toBe(false));
});
