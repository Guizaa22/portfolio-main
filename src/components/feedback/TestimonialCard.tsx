import { Linkedin, Quote } from "lucide-react";
import type { PublicTestimonial } from "@/lib/feedback";

export function TestimonialCard({ t }: { t: PublicTestimonial }) {
  const title = [t.role, t.company].filter(Boolean).join(" · ");
  return (
    <figure className="flex h-full flex-col rounded-lg border border-border bg-card/75 p-6 backdrop-blur-md transition-colors hover:border-primary/60 sm:p-8">
      <Quote aria-hidden className="h-6 w-6 text-primary" />
      <blockquote className="mt-4 flex-1 whitespace-pre-line font-serif text-lg leading-relaxed text-foreground/90">
        {t.quote}
      </blockquote>
      <figcaption className="mt-6 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-lg font-bold leading-tight">{t.name}</span>
          {t.linkedin && (
            <a
              href={t.linkedin}
              target="_blank"
              rel="noopener noreferrer nofollow"
              aria-label={`${t.name} on LinkedIn`}
              className="shrink-0 text-muted-foreground transition-colors hover:text-primary"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
        </div>
        {title && <p className="mt-1 text-sm text-primary">{title}</p>}
        <p className="mt-1 text-xs text-muted-foreground">{t.relation}</p>
      </figcaption>
    </figure>
  );
}
