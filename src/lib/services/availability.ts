// Jurisdiction-specific service availability. SINGLE SOURCE OF TRUTH for what may be advertised or booked in each market.
// Why it exists: the Qatar Commercial Registration (254551) and Commercial License (345520) list ONE activity, 742010 "Photographic activities".
// Other services are not on the Qatar licence; they must not be advertised to, or bookable by, Qatar customers until the Founder records them
// here as "authorised" after the official documents show the activity. This does NOT say those services are unlawful elsewhere: Ghana and other
// markets are "unverified" until their own documents are checked. Nothing is wired into pages yet (see docs/seo): this module is the control point.
export type Market = "qatar" | "ghana" | "other";
export type Availability = "authorised" | "unverified" | "pending_licence";
export type ServiceKey = "photography" | "videography" | "graphic-design" | "branding" | "content-creation" | "production" | "talent-management" | "workshops";

export const SERVICE_AVAILABILITY: Record<ServiceKey, Record<Market, Availability>> = {
  photography: { qatar: "authorised", ghana: "unverified", other: "unverified" },
  // Videography/production: an amendment to the Qatar registration is being investigated (pending_licence); event videotaping may or may not already fall under 742010 (unconfirmed).
  videography: { qatar: "pending_licence", ghana: "unverified", other: "unverified" },
  production: { qatar: "pending_licence", ghana: "unverified", other: "unverified" },
  "graphic-design": { qatar: "unverified", ghana: "unverified", other: "unverified" },
  branding: { qatar: "unverified", ghana: "unverified", other: "unverified" },
  "content-creation": { qatar: "unverified", ghana: "unverified", other: "unverified" },
  "talent-management": { qatar: "unverified", ghana: "unverified", other: "unverified" },
  workshops: { qatar: "unverified", ghana: "unverified", other: "unverified" },
};

/** True only when the service is recorded as authorised for that market. Anything else must not be advertised or bookable there. */
export function mayAdvertise(service: ServiceKey, market: Market): boolean {
  return SERVICE_AVAILABILITY[service]?.[market] === "authorised";
}

/** The services that may carry Qatar-targeted keywords, metadata and booking today. */
export function qatarAdvertisableServices(): ServiceKey[] {
  return (Object.keys(SERVICE_AVAILABILITY) as ServiceKey[]).filter((s) => mayAdvertise(s, "qatar"));
}

/** Service pages whose slug is also a ServiceKey. Anything else (a future CMS slug) is treated as "no notice, no Qatar claim". */
export function isServiceKey(slug: string): slug is ServiceKey {
  return Object.prototype.hasOwnProperty.call(SERVICE_AVAILABILITY, slug);
}

/**
 * Plain-language availability notice for a service page, or null when none is needed.
 * Shown ONLY for services that are recorded as pending a Qatar licence, and only when the site owner switches it on
 * (see the page). It states what is verified — in Qatar the company currently provides photography — and never says anything
 * about Ghana or other markets, which are "unverified", not prohibited. Wording is for counsel review before it is switched on.
 */
export function qatarAvailabilityNotice(slug: string): string | null {
  if (!isServiceKey(slug)) return null;
  if (SERVICE_AVAILABILITY[slug].qatar !== "pending_licence") return null;
  return "Availability depends on where the work takes place. In Qatar, ORDIFT STUDIOS currently provides photography; this service is not yet offered there. Please get in touch to confirm availability for your location.";
}

/** schema.org areaServed for a service page: Qatar only when that service is recorded as authorised there; otherwise no claim is made. */
export function areaServedFor(slug: string): { "@type": "Country"; name: string }[] | null {
  if (!isServiceKey(slug) || !mayAdvertise(slug, "qatar")) return null;
  return [{ "@type": "Country", name: "Qatar" }];
}
