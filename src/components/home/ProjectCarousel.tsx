"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { CountUp } from "@/components/CountUp";
import { coverFor, projectsData, type PortfolioItem } from "@/data/projects";
import { carouselProjectIds } from "@/data/portfolio";

const items: PortfolioItem[] = carouselProjectIds
  .map((id) => projectsData.find((p) => p.id === id))
  .filter((p): p is PortfolioItem => Boolean(p));

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Project gallery: one horizontal strip of cover cards. Scroll sideways with a
 * trackpad or shift+wheel, drag with the mouse (it keeps its momentum), swipe
 * on touch, or use the arrows and the keyboard. Cards snap into place.
 * Styles live under "Project gallery" in globals.css.
 */
export function ProjectCarousel() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const [active, setActive] = useState(0);
  const drag = useRef({ down: false, moved: false, startX: 0, startLeft: 0, lastX: 0, lastT: 0, v: 0 });
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const cardStep = () => {
    const cards = trackRef.current?.querySelectorAll<HTMLElement>("[data-card]");
    if (!cards || cards.length < 2) return cards?.[0]?.offsetWidth ?? 0;
    return cards[1].offsetLeft - cards[0].offsetLeft;
  };

  const sync = useCallback(() => {
    const track = trackRef.current;
    const step = cardStep();
    if (!track || !step) return;
    const max = track.scrollWidth - track.clientWidth;
    const progress = max > 0 ? track.scrollLeft / max : 0;
    if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.06, progress)})`;
    // at the far end the last card may not reach the left edge, so trust progress there
    setActive(progress > 0.985 ? items.length - 1 : Math.min(items.length - 1, Math.round(track.scrollLeft / step)));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          sync();
        });
    };
    // Sideways wheel/trackpad gestures belong to the strip: keep them away from
    // the page's smooth scroller so the browser scrolls the strip natively.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("resize", onScroll);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle.current);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onScroll);
    };
  }, [sync]);

  const scrollToIndex = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.max(0, Math.min(items.length - 1, index));
    track.scrollTo({ left: i * cardStep(), behavior: "smooth" });
  };
  const go = (dir: 1 | -1) => scrollToIndex(active + dir);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return; // touch scrolls natively
    const track = trackRef.current;
    if (!track) return;
    clearTimeout(settle.current);
    drag.current = {
      down: true,
      moved: false,
      startX: e.clientX,
      startLeft: track.scrollLeft,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
    };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.down || !track) return;
    const dx = e.clientX - d.startX;
    if (!d.moved) {
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      // snapping fights a hand-driven scroll, so it is off until the drag settles
      track.dataset.dragging = "1";
      track.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = 0.7 * d.v + 0.3 * ((e.clientX - d.lastX) / dt);
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    track.scrollLeft = d.startLeft - dx;
  };
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const track = trackRef.current;
    if (!d.down || !track) return;
    d.down = false;
    if (!d.moved) return;
    if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    // carry the throw forward, then land on the nearest card
    // (a flick moves at most two cards past where the hand let go)
    const step = cardStep();
    if (step) {
      const here = track.scrollLeft / step;
      const thrown = (track.scrollLeft - Math.max(-3, Math.min(3, d.v)) * 260) / step;
      scrollToIndex(Math.round(Math.max(here - 2, Math.min(here + 2, thrown))));
    }
    settle.current = setTimeout(() => delete track.dataset.dragging, 520);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  return (
    <div>
      <div
        ref={trackRef}
        role="region"
        aria-label="Featured projects, scroll sideways"
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          // a drag should not count as a click on a card link
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className="gallery-track no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 pb-8 pt-3 sm:-mx-8 sm:px-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        {items.map((p, i) => {
          const Icon = p.icon;
          return (
            <article key={p.id} data-card className="gallery-card group w-[84%] shrink-0 sm:w-[25rem] lg:w-[27rem]">
              <Link
                href={`/projects?open=${p.id}`}
                draggable={false}
                className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div className="gallery-cover relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={coverFor(p)}
                    alt=""
                    width={800}
                    height={500}
                    unoptimized
                    draggable={false}
                    loading={i < 3 ? "eager" : "lazy"}
                    className="h-full w-full select-none object-cover"
                  />
                  <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-xs text-white/90 backdrop-blur">
                    {p.status === "ongoing" ? `${p.period} · in progress` : p.period}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="flex items-center gap-2 text-sm font-medium text-primary">
                    <Icon className="h-4 w-4" />
                    {p.impact}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-tight">{p.title}</h3>

                  <dl className="my-5 grid grid-cols-3 gap-3 border-y border-border py-4">
                    {p.metrics.map((m) => (
                      <div key={m.label}>
                        <dd className="font-display text-xl font-bold">
                          <CountUp value={m.value} />
                        </dd>
                        <dt className="text-xs text-muted-foreground">{m.label}</dt>
                      </div>
                    ))}
                  </dl>

                  <p className="mb-5 line-clamp-3 font-serif text-[0.95rem] leading-relaxed text-muted-foreground">
                    {p.highlights[0]}
                  </p>

                  <div className="mt-auto flex flex-wrap gap-2 pb-5">
                    {p.skills.slice(0, 4).map((s) => (
                      <span key={s} className="rounded border border-border px-2 py-1 text-xs text-foreground/80">
                        {s}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-2 font-medium text-foreground transition-colors group-hover:text-primary">
                    Read the details
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </article>
          );
        })}
        {/* keeps the last card clear of the right edge when it snaps */}
        <div aria-hidden className="w-px shrink-0" />
      </div>

      <div className="flex items-center gap-5">
        <p className="shrink-0 text-sm tabular-nums text-muted-foreground" aria-live="polite">
          <span className="font-medium text-foreground">{pad(active + 1)}</span> / {pad(items.length)}
        </p>
        <div aria-hidden className="h-px flex-1 overflow-hidden bg-border">
          <span ref={barRef} className="block h-full origin-left bg-primary transition-transform duration-200 ease-out" />
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={active === 0}
            aria-label="Previous project"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-border disabled:hover:text-inherit"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={active === items.length - 1}
            aria-label="Next project"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-border disabled:hover:text-inherit"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
