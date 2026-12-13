// BreadcrumbList structured data (supported by Google). Built from the real page hierarchy only; no invented levels.
export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(siteUrl: string, trail: Crumb[]) {
  const base = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${base}${c.path}`,
    })),
  };
}
