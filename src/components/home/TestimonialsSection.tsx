"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TestimonialCard } from "@/components/feedback/TestimonialCard";
import type { PublicTestimonial } from "@/lib/feedback";

/** Latest approved reviews, loaded live from /api/testimonials. */
export function TestimonialsSection() {
  const [items, setItems] = useState<PublicTestimonial[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/testimonials")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => !cancelled && setItems((d.items as PublicTestimonial[]) ?? []))
      .catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
  }, []);

  if (items === null) {
    return (
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-lg border border-border bg-card/50" />
        ))}
      </div>
    );
  }

  return (
    <>
      {items.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.slice(0, 6).map((t) => (
            <TestimonialCard key={t.id} t={t} />
          ))}
        </div>
      ) : (
        <p className="max-w-[52ch] font-serif text-lg text-muted-foreground">
          Reviews from people I have worked with will appear here.
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        {items.length > 6 && (
          <Button asChild variant="outline">
            <Link href="/feedback">See all reviews</Link>
          </Button>
        )}
        <Button asChild variant={items.length > 6 ? "ghost" : "outline"}>
          <Link href="/feedback#leave-a-review">
            Worked with me? Leave a review <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </>
  );
}
