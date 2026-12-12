import { NextResponse } from "next/server";
import { getApprovedTestimonials } from "@/lib/feedback";

/** Public, approved testimonials only (no emails). Used by the home page section. */
export async function GET() {
  const items = await getApprovedTestimonials();
  return NextResponse.json(
    { items },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600" } },
  );
}
