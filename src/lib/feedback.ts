/**
 * Testimonial storage on Upstash Redis (Vercel Marketplace → Storage → Upstash
 * for Redis). Talks to the Upstash REST API with plain fetch, so there is no
 * extra dependency and Next.js can cache the public read by tag.
 *
 * Every submission lands as "pending" and only shows on the site once it is
 * approved from /feedback/admin. Server-side only: never import from a client
 * component (it reads the Redis token).
 */
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

export type TestimonialStatus = "pending" | "approved";

export type Testimonial = {
  id: string;
  name: string;
  role: string;
  company: string;
  relation: string;
  quote: string;
  linkedin?: string;
  /** Private: only visible on the admin page, so you can check who wrote it. */
  email?: string;
  status: TestimonialStatus;
  createdAt: string;
};

/** What the public site is allowed to see. */
export type PublicTestimonial = Omit<Testimonial, "email" | "status">;

export const TESTIMONIALS_TAG = "testimonials";
const KEY = "testimonials";

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export const storeConfigured = Boolean(url && token);

type RedisReply = { result?: unknown; error?: string };

async function redis(
  command: (string | number)[],
  init?: { tags?: string[]; revalidate?: number },
): Promise<unknown> {
  if (!url || !token) throw new Error("Testimonial store is not configured.");
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    ...(init ? { next: init } : { cache: "no-store" as const }),
  });
  const data = (await res.json()) as RedisReply;
  if (!res.ok || data.error) throw new Error(data.error ?? `Redis HTTP ${res.status}`);
  return data.result;
}

function parseAll(result: unknown): Testimonial[] {
  // HGETALL over REST returns a flat [field, value, field, value, ...] array.
  const flat = Array.isArray(result) ? (result as string[]) : [];
  const items: Testimonial[] = [];
  for (let i = 1; i < flat.length; i += 2) {
    try {
      items.push(JSON.parse(flat[i]) as Testimonial);
    } catch {
      /* skip a malformed entry */
    }
  }
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function toPublic(t: Testimonial): PublicTestimonial {
  const { id, name, role, company, relation, quote, linkedin, createdAt } = t;
  return { id, name, role, company, relation, quote, createdAt, ...(linkedin ? { linkedin } : {}) };
}

/** Approved testimonials, newest first. Cached until an approve/delete revalidates the tag. */
export async function getApprovedTestimonials(): Promise<PublicTestimonial[]> {
  if (!storeConfigured) return [];
  try {
    const all = parseAll(await redis(["HGETALL", KEY], { tags: [TESTIMONIALS_TAG], revalidate: 3600 }));
    return all.filter((t) => t.status === "approved").map(toPublic);
  } catch (err) {
    console.error("Could not load testimonials:", err);
    return [];
  }
}

/** Every testimonial, including pending ones and private emails. Admin only. */
export async function getAllTestimonials(): Promise<Testimonial[]> {
  return parseAll(await redis(["HGETALL", KEY]));
}

export async function addTestimonial(
  input: Omit<Testimonial, "id" | "status" | "createdAt">,
): Promise<Testimonial> {
  const item: Testimonial = {
    ...input,
    id: randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await redis(["HSET", KEY, item.id, JSON.stringify(item)]);
  return item;
}

export async function setTestimonialStatus(id: string, status: TestimonialStatus): Promise<boolean> {
  const raw = await redis(["HGET", KEY, id]);
  if (typeof raw !== "string") return false;
  const item = { ...(JSON.parse(raw) as Testimonial), status };
  await redis(["HSET", KEY, id, JSON.stringify(item)]);
  return true;
}

export async function deleteTestimonial(id: string): Promise<boolean> {
  return Number(await redis(["HDEL", KEY, id])) > 0;
}

/**
 * Fixed-window rate limit: at most `limit` hits per `windowSeconds` per key.
 * The key is hashed so raw IP addresses are never stored.
 */
export async function rateLimited(id: string, limit = 5, windowSeconds = 3600): Promise<boolean> {
  const key = `ratelimit:feedback:${createHash("sha256").update(id).digest("hex").slice(0, 32)}`;
  const count = Number(await redis(["INCR", key]));
  if (count === 1) await redis(["EXPIRE", key, windowSeconds]);
  return count > limit;
}

/** Constant-time comparison of a supplied secret with an env value. */
export function secretMatches(supplied: string | null | undefined, expected: string | undefined): boolean {
  if (!expected || !supplied) return false;
  const a = createHash("sha256").update(supplied).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
