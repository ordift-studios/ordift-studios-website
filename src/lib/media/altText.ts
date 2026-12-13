// Meaningful alternative text when the CMS image has none. A linked image
// whose only accessible name is empty is announced as a bare link by screen
// readers and gives search engines nothing to index (5 of 15 images on /work
// were empty, checked live 2026-12-05). This never replaces real alt text a
// person wrote — it only fills a blank or whitespace-only value, using the
// project or department name the image already represents.
export function altOrFallback(alt: string | null | undefined, fallback: string): string {
  const own = (alt ?? "").trim();
  if (own) return own;
  return fallback.trim();
}

// Gallery photographs in the CMS are frequently uploaded without alt text (checked locally 2026-12-05: 103 of 105 photographs on the Doha runway project had none).
// This fills ONLY the blanks, with a plain factual description of what is certain — which project it belongs to and its place in the set — and never overwrites alt text a person wrote.
export function withGalleryAlt<T extends { alt: string }>(projectTitle: string, images: T[]): T[] {
  const total = images.length;
  return images.map((img, i) => (img.alt && img.alt.trim() ? img : { ...img, alt: `${projectTitle} — photograph ${i + 1} of ${total}` }));
}
