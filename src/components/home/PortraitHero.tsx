"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/useTranslation";
import { profile } from "@/data/portfolio";

/** Tunis clock for the location chip. Renders a placeholder until mounted so server and client markup match. */
function TunisTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Tunis",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time || "--:--"}</span>;
}

/**
 * Home hero: the headline and calls to action. The armored figure on the
 * right is the page-wide ArmorBackdrop, which stays in place from the first
 * frame. On the first visit of a session the text rises in once the loader
 * lifts (see "Portrait hero" in globals.css); repeat visits and reduced-motion
 * users get the finished layout with no animation.
 */
export function PortraitHero() {
  const { t } = useTranslation();
  // The last element to animate marks the intro as played for this session,
  // so coming back to Home later in the same visit does not replay it.
  const markSeen = (e: React.AnimationEvent) => {
    if (e.animationName === "hero-rise") document.documentElement.dataset.seen = "1";
  };

  return (
    <section
      id="top"
      className="relative -mt-16 flex min-h-[100svh] flex-col overflow-hidden pt-16 lg:block"
    >
      {/* red light behind the figure */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-18%] top-[4%] h-[80vh] w-[80vh] rounded-full bg-primary/15 blur-[130px] lg:right-[2%]"
      />
      {/* Text */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[90rem] px-5 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:items-center">
        <div className="pointer-events-auto w-full pb-[62svh] pt-8 lg:w-[56%] lg:pb-20 lg:pt-0">
          <p className="hero-anim hero-rise mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
            <span className="font-medium text-foreground">{profile.name}</span>
            <span aria-hidden className="hidden h-px w-8 bg-border sm:block" />
            <span>Cybersecurity engineering student</span>
          </p>

          <h1 className="hero-title text-[3.6rem] sm:text-7xl lg:text-[6.8rem]">
            <span className="hero-anim hero-rise hero-rise-2 block">Attack it.</span>
            <span className="hero-anim hero-rise hero-rise-3 block font-serif font-normal italic">
              Then defend it.
            </span>
          </h1>

          <p className="hero-anim hero-rise hero-rise-3 mt-8 max-w-[40ch] font-serif text-lg leading-relaxed text-muted-foreground sm:text-xl">
            {t("hero.description")}
          </p>

          <div
            onAnimationEnd={markSeen}
            className="hero-anim hero-rise hero-rise-4 mt-9 flex flex-wrap items-center gap-3"
          >
            <Button asChild size="lg">
              <Link href="#work">
                See the work
                <ArrowDown className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={profile.cv} target="_blank" rel="noopener noreferrer">
                <Download className="mr-2 h-4 w-4" />
                Download CV
              </a>
            </Button>
          </div>

          <div className="hero-anim hero-rise hero-rise-4 mt-8 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-foreground backdrop-blur">
              <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-400" />
              Open to opportunities
            </span>
            <span className="rounded-full border border-border bg-card/70 px-3 py-1.5 text-muted-foreground backdrop-blur">
              Tunis, Tunisia · <TunisTime /> GMT+1
            </span>
          </div>
        </div>
      </div>

      {/* fade into the next section */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-28 bg-gradient-to-t from-background/60 to-transparent"
      />
    </section>
  );
}
