"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { MapPin } from "lucide-react";
import { experience } from "@/data/portfolio";

/** Viewport heights of scrolling spent on each role (desktop only). */
const VH_PER_ROLE = 70;

/**
 * Chronological list on the left (newest first) with the selected role's
 * details on the right. On desktop the block pins while you scroll and the
 * active role follows the scroll position, walking through every entry
 * before the page moves on. On smaller screens the list is tap-to-select.
 */
export function ExperienceTimeline() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);
  const active = experience[activeIndex] ?? experience[0];
  const count = experience.length;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!isDesktop) return;
    const next = Math.min(count - 1, Math.max(0, Math.floor(p * count)));
    setActiveIndex((prev) => (prev === next ? prev : next));
  });

  const select = (i: number) => {
    setActiveIndex(i);
    const el = wrapperRef.current;
    if (!isDesktop || !el) return;
    // Jump to the middle of that role's scroll slice so the pinned view stays in sync.
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((i + 0.5) / count) * travel, behavior: "smooth" });
  };

  return (
    <div
      ref={wrapperRef}
      className="relative lg:h-[var(--exp-h)]"
      style={{ ["--exp-h" as string]: `calc(${count * VH_PER_ROLE}vh + 100vh)` }}
    >
      <div className="grid gap-10 lg:sticky lg:top-24 lg:grid-cols-12 lg:gap-16">
        <div role="tablist" aria-label="Roles" aria-orientation="vertical" className="relative lg:col-span-4">
          <span aria-hidden className="absolute bottom-3 left-[0.6rem] top-3 w-px bg-border" />
          {/* Scroll progress fill along the rail (desktop). */}
          <motion.span
            aria-hidden
            className="absolute left-[0.6rem] top-3 hidden w-px origin-top bg-primary lg:block"
            style={{ bottom: "0.75rem", scaleY: scrollYProgress }}
          />
          <ul className="space-y-2">
            {experience.map((e, i) => {
              const selected = i === activeIndex;
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    role="tab"
                    id={`tab-${e.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${e.id}`}
                    onClick={() => select(i)}
                    className="group relative flex w-full items-start gap-5 rounded-md py-3 pl-0 pr-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span
                      aria-hidden
                      className={`relative z-10 mt-1.5 h-[1.3rem] w-[1.3rem] shrink-0 rounded-full border-2 transition-colors ${
                        selected ? "border-primary bg-primary" : "border-border bg-background group-hover:border-primary/70"
                      }`}
                    />
                    <span>
                      <span className={`block font-display text-3xl font-bold leading-none transition-colors ${selected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>
                        {e.start}
                      </span>
                      <span className={`mt-1 block text-sm ${selected ? "text-primary" : "text-muted-foreground"}`}>
                        {e.company}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 hidden pl-10 text-xs uppercase tracking-widest text-muted-foreground lg:block">
            {activeIndex + 1} / {count} · scroll to continue
          </p>
        </div>

        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              role="tabpanel"
              id={`panel-${active.id}`}
              aria-labelledby={`tab-${active.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="rounded-lg border border-border bg-card/75 p-6 backdrop-blur-md sm:p-9 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto"
            >
              <p className="text-sm text-muted-foreground">{active.period}</p>
              <h3 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{active.role}</h3>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-primary">
                <span className="font-medium">{active.company}</span>
                <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  {active.location}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{active.field}</p>

              <ul className="mt-6 space-y-4 font-serif text-lg leading-relaxed text-foreground/90">
                {active.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span aria-hidden className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-2">
                {active.skills.map((s) => (
                  <span key={s} className="rounded border border-border px-2.5 py-1 text-xs text-foreground/80">
                    {s}
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
