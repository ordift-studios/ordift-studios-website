import { describe, expect, it } from "vitest";
import { altOrFallback, withGalleryAlt } from "./altText";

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

describe("withGalleryAlt", () => {
  const imgs = [{ url: "a", alt: "" }, { url: "b", alt: "A model in red" }, { url: "c", alt: "   " }];
  it("fills only blank alt text and keeps real descriptions", () => {
    const out = withGalleryAlt("DHL Fashion Collective 2026", imgs);
    expect(out.map((i) => i.alt)).toEqual([
      "DHL Fashion Collective 2026 — photograph 1 of 3",
      "A model in red",
      "DHL Fashion Collective 2026 — photograph 3 of 3",
    ]);
  });
  it("does not mutate the input and keeps other fields", () => {
    const out = withGalleryAlt("T", imgs);
    expect(imgs[0].alt).toBe("");
    expect(out[0].url).toBe("a");
  });
  it("handles an empty gallery", () => {
    expect(withGalleryAlt("T", [])).toEqual([]);
  });
});
