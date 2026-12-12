import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  TESTIMONIALS_TAG,
  deleteTestimonial,
  getAllTestimonials,
  secretMatches,
  setTestimonialStatus,
  storeConfigured,
} from "@/lib/feedback";

export const dynamic = "force-dynamic";

function authorized(req: NextRequest) {
  return secretMatches(req.headers.get("x-admin-key"), process.env.FEEDBACK_ADMIN_KEY);
}

function guard(req: NextRequest) {
  if (!process.env.FEEDBACK_ADMIN_KEY) {
    return NextResponse.json({ error: "FEEDBACK_ADMIN_KEY is not set on the server." }, { status: 503 });
  }
  if (!authorized(req)) return NextResponse.json({ error: "Wrong admin key." }, { status: 401 });
  if (!storeConfigured) {
    return NextResponse.json({ error: "No Redis store is connected to this project yet." }, { status: 503 });
  }
  return null;
}

/** List every testimonial (pending and approved). */
export async function GET(req: NextRequest) {
  const denied = guard(req);
  if (denied) return denied;
  try {
    return NextResponse.json({ items: await getAllTestimonials() });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not load testimonials." }, { status: 500 });
  }
}

/** { action: "approve" | "hide" | "delete", id } */
export async function POST(req: NextRequest) {
  const denied = guard(req);
  if (denied) return denied;

  const { action, id } = (await req.json().catch(() => ({}))) as { action?: string; id?: string };
  if (typeof id !== "string" || !id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  let ok = false;
  try {
    if (action === "approve") ok = await setTestimonialStatus(id, "approved");
    else if (action === "hide") ok = await setTestimonialStatus(id, "pending");
    else if (action === "delete") ok = await deleteTestimonial(id);
    else return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not update the testimonial." }, { status: 500 });
  }
  if (!ok) return NextResponse.json({ error: "Testimonial not found." }, { status: 404 });

  // Refresh the cached public list and the pages that show it.
  revalidateTag(TESTIMONIALS_TAG);
  revalidatePath("/feedback");
  return NextResponse.json({ ok: true });
}
