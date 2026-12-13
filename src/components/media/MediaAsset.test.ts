import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import MediaAsset from "./MediaAsset";
import type { MediaAsset as MediaAssetType } from "@/lib/content/types";

const blocked = { type: "embed", url: "https://petapixel.com/2026/x/", alt: "Summary of the article" } as unknown as MediaAssetType;
const allowed = { type: "embed", url: "https://www.youtube.com/embed/abc", alt: "A film" } as unknown as MediaAssetType;

describe("MediaAsset embeds", () => {
  it("shows a link card for an embed the security policy would block (no frame)", () => {
    const html = renderToString(createElement(MediaAsset, { media: blocked }));
    expect(html).not.toContain("<iframe");
    expect(html).toContain('href="https://petapixel.com/2026/x/"');
    expect(html.replace(/<!-- -->/g, "")).toContain("Read the original on petapixel.com");
  });
  it("renders NO link inside a card that is itself a link (a link in a link is invalid HTML and caused React error #418)", () => {
    const html = renderToString(createElement(MediaAsset, { media: blocked, insideLink: true }));
    expect(html).not.toContain("<a");
    expect(html.replace(/<!-- -->/g, "")).toContain("petapixel.com");
  });
  it("still frames an allowed player", () => {
    expect(renderToString(createElement(MediaAsset, { media: allowed }))).toContain("<iframe");
  });
});
