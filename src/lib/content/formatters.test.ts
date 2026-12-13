import { describe, expect, it, afterEach } from "vitest";
import { formatDate } from "./formatters";

describe("formatDate", () => {
  const original = process.env.TZ;
  afterEach(() => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  });
  it("formats a calendar date as the same day in every time zone", () => {
    for (const tz of ["UTC", "Asia/Qatar", "Africa/Accra", "America/Los_Angeles", "Pacific/Auckland"]) {
      process.env.TZ = tz;
      expect(formatDate("2026-09-21")).toBe("21 September 2026");
    }
  });
  it("handles a missing value", () => {
    expect(formatDate(null)).toBe("To be announced");
  });
});
