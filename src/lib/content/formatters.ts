// Generic date formatting shared across content types (Workshops, Journal,
// and anything future). Lives in a neutral location rather than inside
// e.g. workshopHelpers.ts, since it isn't workshop-specific logic — same
// reasoning as the src/lib/shared/ move in ARCHITECTURE.md.

export function formatDate(iso: string | null): string {
  if (!iso) return "To be announced";
  // Fixed to UTC: the CMS stores calendar DATES (no time zone), which parse as UTC midnight. Formatting in the viewer's own zone made the server render
  // (UTC) differ from the browser in any zone west of UTC (the day before, plus a React hydration mismatch) — one day off for visitors in the Americas.
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
