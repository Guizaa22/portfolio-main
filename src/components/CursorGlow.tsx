"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE =
  'a, button, [role="button"], input, textarea, select, summary, label, [data-card], [data-cursor]';

/**
 * Site-wide cursor accent: a ring that trails the pointer and a soft light
 * around it. The ring grows over anything clickable. Mouse only; the native
 * cursor stays visible, and touch or reduced-motion users get nothing extra.
 * Styles live under "Cursor" in globals.css.
 */
export function CursorGlow() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0;
    let ty = 0;
    let rx = 0;
    let ry = 0;
    let frame = 0;
    let shown = false;

    const draw = () => {
      rx += (tx - rx) * 0.22;
      ry += (ty - ry) * 0.22;
      root.style.setProperty("--cx", `${tx}px`);
      root.style.setProperty("--cy", `${ty}px`);
      root.style.setProperty("--rx", `${rx}px`);
      root.style.setProperty("--ry", `${ry}px`);
      frame = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.2 ? requestAnimationFrame(draw) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        rx = tx;
        ry = ty;
        root.dataset.active = "1";
      }
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      root.dataset.hover = target ? "1" : "0";
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onLeave = () => {
      shown = false;
      delete root.dataset.active;
    };
    const onDown = () => (root.dataset.press = "1");
    const onUp = () => delete root.dataset.press;

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="cursor-layer">
      <div className="cursor-glow" />
      <div className="cursor-ring">
        <span />
      </div>
    </div>
  );
}
