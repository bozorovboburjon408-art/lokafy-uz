"use client";

import { useEffect, type RefObject } from "react";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** 0..1 over [a, b] of p. */
export const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
/** Ease in-out, so a leaf or a plate never starts or stops with a jolt. */
export const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * One rAF-throttled scroll listener that hands the element's scroll progress
 * to `write`, which sets CSS custom properties. React never re-renders on scroll.
 *
 * mode "pinned": 0 when the top reaches the viewport top, 1 when the bottom
 *                reaches the viewport bottom (sticky stage inside a tall section).
 * mode "exit":   0 at rest, 1 once the element has scrolled fully out the top.
 */
export function useSceneVars(
  ref: RefObject<HTMLElement | null>,
  mode: "pinned" | "exit",
  write: (el: HTMLElement, p: number) => void
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      write(el, mode === "pinned" ? 1 : 0);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p =
        mode === "pinned"
          ? (() => {
              const travel = r.height - window.innerHeight;
              return travel > 0 ? clamp01(-r.top / travel) : 0;
            })()
          : clamp01(-r.top / Math.max(1, r.height));
      write(el, p);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // `write` is a module-level function in every caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, mode]);
}
