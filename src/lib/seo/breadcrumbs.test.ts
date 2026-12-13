import { describe, expect, it } from "vitest";
import { breadcrumbJsonLd } from "./breadcrumbs";

describe("breadcrumbJsonLd", () => {
  it("starts at Home, numbers items from 1 and uses absolute URLs", () => {
    const j = breadcrumbJsonLd("https://ordiftstudios.com/", [{ name: "Services", path: "/services" }, { name: "Photography", path: "/services/photography" }]);
    expect(j["@type"]).toBe("BreadcrumbList");
    expect(j.itemListElement.map((x) => [x.position, x.name, x.item])).toEqual([
      [1, "Home", "https://ordiftstudios.com"],
      [2, "Services", "https://ordiftstudios.com/services"],
      [3, "Photography", "https://ordiftstudios.com/services/photography"],
    ]);
  });
});
