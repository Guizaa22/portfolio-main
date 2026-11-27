import { ArrowUpRight, BadgeCheck, Flag } from "lucide-react";
import { certifications, ctfs } from "@/data/portfolio";

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso)
  );

/** Hexagon badge drawn in the site's own colours (not the issuer's artwork). */
function HexBadge({ label }: { label: string }) {
  return (
    <div className="relative flex h-24 w-[5.4rem] shrink-0 items-center justify-center">
      <svg viewBox="0 0 86 96" aria-hidden className="absolute inset-0 h-full w-full">
        <path
          d="M43 3 81 25v46L43 93 5 71V25Z"
          className="fill-primary/10 stroke-primary transition-colors duration-300 group-hover:fill-primary/20"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M43 13 72 30v36L43 83 14 66V30Z" className="fill-none stroke-primary/40" strokeWidth="1" />
      </svg>
      <span className="relative font-display text-[1.05rem] font-bold tracking-tight">{label}</span>
    </div>
  );
}

/**
 * Certifications, each linking to the issuer's public verification page.
 * A CTF block appears next to them once `ctfs` in data/portfolio.ts has entries.
 */
export function Certifications() {
  return (
    <div className="space-y-12">
      <ul className="grid gap-6 lg:grid-cols-2">
        {certifications.map((c) => (
          <li key={c.id}>
            <a
              href={c.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-card
              className="lift-card group flex h-full gap-5 rounded-lg border border-border bg-card/75 p-6 backdrop-blur-md sm:gap-6 sm:p-7"
            >
              <HexBadge label={c.short} />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span className="font-medium text-primary">{c.issuer}</span>
                  <span aria-hidden className="h-px w-5 bg-border" />
                  <span>{c.level}</span>
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold leading-tight">{c.name}</h3>
                <p className="mt-3 font-serif text-[0.98rem] leading-relaxed text-muted-foreground">{c.summary}</p>

                <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-4 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Issued</dt>
                    <dd className="tabular-nums">{fmt(c.issued)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Valid until</dt>
                    <dd className="tabular-nums">{fmt(c.validUntil)}</dd>
                  </div>
                  {c.credentialId && (
                    <div>
                      <dt className="text-xs text-muted-foreground">Certification ID</dt>
                      <dd className="tabular-nums">{c.credentialId}</dd>
                    </div>
                  )}
                </dl>

                <span className="mt-5 inline-flex items-center gap-2 font-medium transition-colors group-hover:text-primary">
                  <BadgeCheck className="h-4 w-4 text-primary" />
                  Verify credential
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>

      {ctfs.length > 0 && (
        <div>
          <h3 className="mb-4 flex items-center gap-2 font-display text-xl font-bold">
            <Flag className="h-5 w-5 text-primary" />
            CTF participations
          </h3>
          <ul className="divide-y divide-border border-y border-border">
            {ctfs.map((c) => (
              <li key={`${c.event}-${c.date}`} className="grid gap-1 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4">
                <span className="font-medium sm:col-span-5">
                  {c.link ? (
                    <a href={c.link} target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                      {c.event}
                    </a>
                  ) : (
                    c.event
                  )}
                </span>
                <span className="text-sm text-muted-foreground sm:col-span-3">{c.team ?? "Solo"}</span>
                <span className="text-sm text-primary sm:col-span-2">{c.result}</span>
                <span className="text-sm tabular-nums text-muted-foreground sm:col-span-2 sm:text-right">{c.date}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
