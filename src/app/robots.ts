import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const isStaging = process.env.SITE_ENV === "staging";

  if (isStaging) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // These already redirect unauthenticated visitors, but excluding
      // them outright stops crawlers from ever indexing a login/redirect
      // variant of an internal route.
      // "/g" = account-free guest gallery links. robots.txt is NOT a privacy control (the
      // real protection is the signed cookie, the passcode and noindex/no-store headers);
      // this only keeps well-behaved crawlers away. "/api" holds internal endpoints.
      disallow: ["/admin", "/portal", "/studio", "/style-preview", "/g", "/api"],
    },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/sitemap.xml`,
  };
}
