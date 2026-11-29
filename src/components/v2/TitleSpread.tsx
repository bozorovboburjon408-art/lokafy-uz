"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useSceneVars } from "./useSceneVars";

const writeExit = (el: HTMLElement, p: number) => el.style.setProperty("--h", p.toFixed(4));

/**
 * Title spread (the hero). Paper ground and three planes:
 *   far   the Registan plate, slow
 *   mid   the title word, which turns white where it crosses the plate
 *         (a second copy lives inside the plate and is offset by exactly the
 *         difference between the two planes, so the knockout stays registered)
 *   near  the small Gur-i Amir print, fastest
 * Scroll and (fine pointers only) the cursor move each plane at its own rate.
 */
export default function TitleSpread({
  word,
  plateAlt,
  printCaption,
  children,
}: {
  word: string;
  plateAlt: string;
  printCaption: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useSceneVars(ref, "exit", writeExit);

  // Gentle pointer depth, lerped so it never snaps. Off for touch and reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, frame = 0;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Fit long words (ru "Прогулка") inside the left page: ~0.47em per glyph in the italic.
  const fit = (cap: number, room: number) => `min(${cap}vw, ${(room / (word.length * 0.47)).toFixed(2)}vw)`;
  const style = {
    "--fs": fit(26, 46),
    "--fs-m": fit(34, 88),
  } as React.CSSProperties;

  return (
    <section ref={ref} aria-labelledby="v2-title" data-folio="0" className="v2h" style={style}>
      <div className="v2h__plate">
        <Image
          src="/images/loca/sam-registan.webp"
          alt={plateAlt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 92vw"
          className="object-cover object-[50%_60%]"
        />
        <div className="v2h__plate-scrim" aria-hidden />
        <span className="v2h__word v2h__word--knock" aria-hidden>
          {word}
        </span>
      </div>

      <h1 id="v2-title" className="v2h__word v2h__word--ink">
        {word}
      </h1>

      <figure className="v2h__print">
        <div className="v2h__print-img">
          <Image
            src="/images/loca/sam-guriamir.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 24vw, 46vw"
            className="object-cover object-[46%_50%]"
          />
        </div>
        <figcaption className="v2h__caption">{printCaption}</figcaption>
      </figure>

      <div className="v2h__copy">{children}</div>
    </section>
  );
}
