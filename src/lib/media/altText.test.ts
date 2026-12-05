import { describe, expect, it } from "vitest";
import { altOrFallback } from "./altText";

describe("altOrFallback", () => {
  it("keeps real alt text untouched", () => {
    expect(altOrFallback("A bride holds a bouquet", "Wedding")).toBe("A bride holds a bouquet");
  });
  it("fills empty, whitespace-only, null and undefined values", () => {
    expect(altOrFallback("", "Baby Christening")).toBe("Baby Christening");
    expect(altOrFallback("   ", "Baby Christening")).toBe("Baby Christening");
    expect(altOrFallback(null, "Baby Christening")).toBe("Baby Christening");
    expect(altOrFallback(undefined, "Baby Christening")).toBe("Baby Christening");
  });
  it("trims the fallback", () => {
    expect(altOrFallback("", "  Graphic Design portfolio ")).toBe("Graphic Design portfolio");
  });
});
