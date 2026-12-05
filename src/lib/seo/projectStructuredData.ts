// Extra structured data for a portfolio project (schema.org CreativeWork): who made it, in what language, and which photographs belong to it.
// Only facts the page already shows are used. Image addresses must be plain public https URLs (no query string, token or signed link), and the list is capped
// so the markup stays small.
const MAX_IMAGES = 6;

type HasUrl = { url?: string | null; type?: string };

function plainPublicImage(u: string | null | undefined): u is string {
  return typeof u === "string" && /^https:\/\/[^?#\s]+$/.test(u);
}

export function projectCreativeWorkExtras(siteUrl: string, hero: HasUrl | null | undefined, gallery: HasUrl[] | null | undefined) {
  const candidates = [hero?.type === "image" || hero?.type === undefined ? hero?.url : null, ...(gallery ?? []).map((g) => g.url)];
  const images = Array.from(new Set(candidates.filter(plainPublicImage))).slice(0, MAX_IMAGES);
  return {
    inLanguage: "en",
    creator: { "@type": "Organization", name: "ORDIFT STUDIOS", url: siteUrl },
    ...(images.length ? { image: images } : {}),
  };
}
