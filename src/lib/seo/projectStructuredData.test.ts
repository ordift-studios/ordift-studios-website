import { describe, expect, it } from "vitest";
import { projectCreativeWorkExtras } from "./projectStructuredData";

describe("projectCreativeWorkExtras", () => {
  const site = "https://ordiftstudios.com";
  it("names ORDIFT STUDIOS as creator and sets the language", () => {
    const x = projectCreativeWorkExtras(site, null, []);
    expect(x.creator).toEqual({ "@type": "Organization", name: "ORDIFT STUDIOS", url: site });
    expect(x.inLanguage).toBe("en");
    expect("image" in x).toBe(false);
  });
  it("lists the hero first, then gallery photographs, without duplicates, capped at six", () => {
    const g = Array.from({ length: 10 }, (_, i) => ({ url: `https://cdn.sanity.io/images/p/d/g${i}.jpg` }));
    const x = projectCreativeWorkExtras(site, { type: "image", url: "https://cdn.sanity.io/images/p/d/hero.jpg" }, [...g, { url: "https://cdn.sanity.io/images/p/d/hero.jpg" }]);
    expect((x as { image: string[] }).image).toHaveLength(6);
    expect((x as { image: string[] }).image[0]).toBe("https://cdn.sanity.io/images/p/d/hero.jpg");
  });
  it("never includes a tokened or signed address, a non-https address or a video hero", () => {
    const x = projectCreativeWorkExtras(
      site,
      { type: "video", url: "https://example.com/film.mp4" },
      [{ url: "https://cdn.sanity.io/images/p/d/a.jpg?token=secret" }, { url: "http://insecure.example/a.jpg" }, { url: null }, { url: "https://cdn.sanity.io/images/p/d/ok.jpg" }],
    );
    expect((x as { image: string[] }).image).toEqual(["https://cdn.sanity.io/images/p/d/ok.jpg"]);
  });
});
