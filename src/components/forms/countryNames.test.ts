import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { getCountries } from "libphonenumber-js";
import { describe, expect, it } from "vitest";
import PhoneInput from "./PhoneInput";
import { COUNTRY_NAMES_EN } from "./countryNames";

// Regression: country names used to come from Intl.DisplayNames, which differs between
// the server and the visitor's browser, so option text mismatched and React raised
// hydration error #418 on the booking, workshop, careers and crew-support forms.
describe("fixed country list", () => {
  it("covers every country libphonenumber-js knows (regenerate countryNames.ts if this fails)", () => {
    const listed = new Set(COUNTRY_NAMES_EN.map(([c]) => c));
    const missing = getCountries().filter((c) => !listed.has(c));
    expect(missing).toEqual([]);
  });
  it("has no duplicates and no empty names", () => {
    const codes = COUNTRY_NAMES_EN.map(([c]) => c);
    expect(new Set(codes).size).toBe(codes.length);
    expect(COUNTRY_NAMES_EN.every(([, n]) => n.trim().length > 1)).toBe(true);
  });
  it("renders the same option text whatever the run-time locale data says", () => {
    const render = () =>
      renderToString(createElement(PhoneInput, { id: "p", label: "Phone", countryCode: "GH", nationalNumber: "", onChange: () => {} }));
    const original = Intl.DisplayNames;
    const a = render();
    // simulate a browser whose locale data names regions differently
    (Intl as unknown as { DisplayNames: unknown }).DisplayNames = class {
      of(code: string) { return `X-${code}`; }
    };
    try {
      expect(render()).toBe(a);
    } finally {
      (Intl as unknown as { DisplayNames: unknown }).DisplayNames = original;
    }
    expect(a).toContain("Hong Kong SAR China");
  });
});
