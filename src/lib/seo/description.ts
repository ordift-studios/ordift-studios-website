// Search snippets show roughly 155-160 characters on desktop (less on mobile); longer meta descriptions are cut off mid-thought by the search engine.
// This trims ONLY an over-long description, preferring the end of the last whole sentence that fits, otherwise the last whole word, and adds an ellipsis in that case.
// Anything already within the limit is returned untouched, and the full text stays on the page itself.
export function clampMetaDescription(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const window = t.slice(0, max);
  const sentenceEnd = Math.max(window.lastIndexOf(". "), window.lastIndexOf("! "), window.lastIndexOf("? "));
  if (sentenceEnd >= Math.floor(max * 0.4)) return window.slice(0, sentenceEnd + 1);
  const wordEnd = window.lastIndexOf(" ");
  const cut = (wordEnd >= Math.floor(max * 0.6) ? window.slice(0, wordEnd) : window.slice(0, max - 1)).replace(/[\s,;:–—-]+$/, "");
  return `${cut}…`;
}
