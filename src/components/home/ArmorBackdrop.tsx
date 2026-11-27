"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/**
 * The armored portrait as a fixed backdrop for the whole home page.
 *
 * At the top it is the hero figure: full strength, face in view. As the page
 * scrolls it dims and slides up, so the rest of the suit comes into view
 * behind the cards, and the bottom of the armor lines up with the bottom of
 * the screen at the end of the page. The page sets two variables
 * (--armor-shift, --armor-dim) once per frame; styles are under
 * "Armor backdrop" in globals.css.
 */
export function ArmorBackdrop() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const figRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const fig = figRef.current;
    if (!root || !fig) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / max));
      // how far the figure has to travel for its bottom edge to reach the screen's bottom
      const travel = Math.max(0, fig.offsetTop + fig.offsetHeight - vh);
      // full strength in the hero, dimmed to a backdrop by the end of the first screen
      const t = Math.min(1, Math.max(0, (y - vh * 0.25) / (vh * 0.75)));
      root.style.setProperty("--armor-shift", `${(-travel * progress).toFixed(1)}px`);
      root.style.setProperty("--armor-dim", t.toFixed(3));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // the page grows as images and fonts load, which changes the travel
    const ro = new ResizeObserver(request);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="armor-backdrop">
      <div className="armor-glow" />
      <div ref={figRef} className="armor-figure [container-type:inline-size]">
        <Image
          src="/img/portrait-soft.webp"
          alt=""
          width={864}
          height={1920}
          priority
          quality={92}
          sizes="(min-width: 1024px) 68svh, 92vw"
          className="armor-img h-full w-full select-none object-contain"
        />
        {/* name plate on the chest */}
        <div className="absolute left-[12%] top-[60%] w-[31%] rounded-[3px] border border-primary/80 bg-black/80 px-[2.5%] py-[1.4%] text-center">
          <p className="font-display text-[clamp(0.55rem,6cqw,1rem)] font-bold leading-tight tracking-wide text-white">
            GUIZANI
          </p>
          <p className="text-[clamp(0.4rem,3.2cqw,0.62rem)] leading-tight tracking-[0.18em] text-primary">
            SEC ENGINEER
          </p>
        </div>
      </div>
    </div>
  );
}
