import { NextResponse } from "next/server";
import { getCurrentUser, primaryPortalPath } from "@/lib/portal/roles";

// Returns ONLY the signed-in visitor's own portal path (e.g. "/portal/client"), never any profile data. Public pages are prerendered and cached for
// everyone, so the personalised "My Account" destination is resolved here after the page loads, for visitors who have a session cookie.
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ href: user ? primaryPortalPath(user.roles) : null }, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
