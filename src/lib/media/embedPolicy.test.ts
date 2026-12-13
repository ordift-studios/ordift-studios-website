import { describe, expect, it } from "vitest";
import { embedSourceLabel, isFrameableEmbed } from "./embedPolicy";

describe("embed policy", () => {
  it("allows only the players the CSP frame-src allows", () => {
    expect(isFrameableEmbed("https://www.youtube.com/embed/abc")).toBe(true);
    expect(isFrameableEmbed("https://www.youtube-nocookie.com/embed/abc")).toBe(true);
    expect(isFrameableEmbed("https://player.vimeo.com/video/1")).toBe(true);
  });
  it("refuses other sites, plain http, look-alike hosts and junk", () => {
    expect(isFrameableEmbed("https://petapixel.com/")).toBe(false);
    expect(isFrameableEmbed("http://www.youtube.com/embed/abc")).toBe(false);
    expect(isFrameableEmbed("https://www.youtube.com.evil.example/embed/abc")).toBe(false);
    expect(isFrameableEmbed("javascript:alert(1)")).toBe(false);
    expect(isFrameableEmbed("")).toBe(false);
  });
  it("labels the source by host name", () => {
    expect(embedSourceLabel("https://www.petapixel.com/2026/x")).toBe("petapixel.com");
    expect(embedSourceLabel("javascript:alert(1)")).toBeNull();
    expect(embedSourceLabel("nonsense")).toBeNull();
  });
});
