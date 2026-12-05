import { describe, expect, it } from "vitest";
import { SERVICE_AVAILABILITY, areaServedFor, isServiceKey, mayAdvertise, qatarAdvertisableServices, qatarAvailabilityNotice } from "./availability";

describe("jurisdiction service availability", () => {
  it("Qatar: only photography (activity 742010) is authorised today", () => {
    expect(qatarAdvertisableServices()).toEqual(["photography"]);
  });
  it("never treats an unverified or pending service as advertisable", () => {
    for (const [service, markets] of Object.entries(SERVICE_AVAILABILITY)) {
      for (const [market, state] of Object.entries(markets)) {
        if (state !== "authorised") expect(mayAdvertise(service as never, market as never)).toBe(false);
      }
    }
  });
  it("does not assume Qatar restrictions apply to Ghana: other markets are 'unverified', not 'prohibited'", () => {
    expect(SERVICE_AVAILABILITY.videography.ghana).toBe("unverified");
    expect(SERVICE_AVAILABILITY.videography.qatar).toBe("pending_licence");
  });

  it("shows an availability notice only for services pending a Qatar licence", () => {
    expect(qatarAvailabilityNotice("videography")).toMatch(/currently provides photography/);
    expect(qatarAvailabilityNotice("production")).not.toBeNull();
    expect(qatarAvailabilityNotice("photography")).toBeNull();
    expect(qatarAvailabilityNotice("graphic-design")).toBeNull();
    expect(qatarAvailabilityNotice("unknown-future-slug")).toBeNull();
  });
  it("the notice never makes a claim about Ghana or other markets", () => {
    expect(qatarAvailabilityNotice("videography")).not.toMatch(/ghana|prohibit|illegal|unlicen/i);
  });
  it("claims Qatar as an area served only for authorised services", () => {
    expect(areaServedFor("photography")).toEqual([{ "@type": "Country", name: "Qatar" }]);
    for (const s of ["videography", "production", "graphic-design", "branding", "content-creation", "talent-management", "workshops", "nope"]) expect(areaServedFor(s)).toBeNull();
  });
  it("isServiceKey does not accept inherited object keys", () => {
    expect(isServiceKey("photography")).toBe(true);
    expect(isServiceKey("toString")).toBe(false);
    expect(isServiceKey("constructor")).toBe(false);
  });
});
