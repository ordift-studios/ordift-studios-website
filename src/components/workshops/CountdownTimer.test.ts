import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import CountdownTimer from "./CountdownTimer";

// Regression: the first render must not read the clock. Reading it made the
// server HTML and the browser's first render disagree (seconds), which is
// React hydration error #418 on the live workshop page.
describe("CountdownTimer first render", () => {
  afterEach(() => vi.useRealTimers());

  it("renders identical markup at two different moments", () => {
    const target = "2099-01-01T00:00:00.000Z";
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-05T10:00:00.000Z"));
    const a = renderToString(createElement(CountdownTimer, { targetDate: target, label: "Registration closes in" }));
    vi.setSystemTime(new Date("2026-12-05T10:00:07.000Z"));
    const b = renderToString(createElement(CountdownTimer, { targetDate: target, label: "Registration closes in" }));
    expect(a).toBe(b);
  });

  it("shows placeholders, not numbers, before mount", () => {
    const html = renderToString(createElement(CountdownTimer, { targetDate: "2099-01-01T00:00:00.000Z", label: "x" }));
    expect(html).toContain("--");
    expect(html).not.toMatch(/>\d\d</);
  });
});
