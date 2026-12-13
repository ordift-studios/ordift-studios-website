import { describe, expect, it } from "vitest";
import { clampMetaDescription } from "./description";

describe("clampMetaDescription", () => {
  it("leaves a description within the limit untouched (apart from whitespace)", () => {
    expect(clampMetaDescription("A short description.")).toBe("A short description.");
    expect(clampMetaDescription("  spaced   out  ")).toBe("spaced out");
    const exactly160 = "a".repeat(160);
    expect(clampMetaDescription(exactly160)).toBe(exactly160);
  });
  it("cuts at the last whole sentence that fits", () => {
    const text = "Photography by ORDIFT STUDIOS at the Doha runway show, covering designers and models. " + "More detail about collections and award presentations follows here at length for readers.";
    const out = clampMetaDescription(text);
    expect(out).toBe("Photography by ORDIFT STUDIOS at the Doha runway show, covering designers and models.");
    expect(out.length).toBeLessThanOrEqual(160);
  });
  it("otherwise cuts at a whole word and adds an ellipsis, never exceeding the limit", () => {
    const text = "word ".repeat(80).trim();
    const out = clampMetaDescription(text);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/wor…$|wo…$/);
  });
  it("handles an unbroken long string", () => {
    const out = clampMetaDescription("x".repeat(400));
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
  });
  it("never returns text longer than the limit for any input length", () => {
    for (let n = 150; n < 400; n += 7) expect(clampMetaDescription("lorem ipsum dolor. ".repeat(40).slice(0, n)).length).toBeLessThanOrEqual(160);
  });
});
