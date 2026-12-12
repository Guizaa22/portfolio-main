import { NextRequest, NextResponse } from "next/server";
import { addTestimonial, rateLimited, secretMatches, storeConfigured } from "@/lib/feedback";

const LINKEDIN = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/[^\s]*$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

/** Submit a testimonial. It is stored as pending until approved in /feedback/admin. */
export async function POST(req: NextRequest) {
  if (!storeConfigured) {
    return NextResponse.json({ error: "Reviews are not open yet. Please try again later." }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never see or fill this field.
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  const invite = process.env.FEEDBACK_INVITE_CODE;
  if (invite && !secretMatches(text(body.invite, 200), invite)) {
    return NextResponse.json(
      { error: "This form needs the invite link I sent you. Please open that link and try again." },
      { status: 403 },
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  try {
    if (await rateLimited(ip)) {
      return NextResponse.json({ error: "Too many submissions. Please try again in an hour." }, { status: 429 });
    }
  } catch (err) {
    console.error("Rate limit check failed:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again later." }, { status: 500 });
  }

  const name = text(body.name, 80);
  const role = text(body.role, 80);
  const company = text(body.company, 80);
  const relation = text(body.relation, 120);
  const quote = typeof body.quote === "string" ? body.quote.trim().slice(0, 800) : "";
  const linkedin = text(body.linkedin, 200);
  const email = text(body.email, 120);

  if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (relation.length < 2) return NextResponse.json({ error: "Please say how we worked together." }, { status: 400 });
  if (quote.length < 30) return NextResponse.json({ error: "Please write at least a couple of sentences (30+ characters)." }, { status: 400 });
  if (linkedin && !LINKEDIN.test(linkedin)) return NextResponse.json({ error: "The LinkedIn link should start with https://linkedin.com/ or https://www.linkedin.com/." }, { status: 400 });
  if (email && !EMAIL.test(email)) return NextResponse.json({ error: "Please check your email address." }, { status: 400 });

  try {
    await addTestimonial({
      name,
      role,
      company,
      relation,
      quote,
      ...(linkedin ? { linkedin } : {}),
      ...(email ? { email } : {}),
    });
  } catch (err) {
    console.error("Could not save testimonial:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again later." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
