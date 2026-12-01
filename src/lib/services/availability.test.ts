import { describe, expect, it } from "vitest";
import { SERVICE_AVAILABILITY, mayAdvertise, qatarAdvertisableServices } from "./availability";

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
});
