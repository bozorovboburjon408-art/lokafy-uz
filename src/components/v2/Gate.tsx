"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { ramp, smooth, useSceneVars } from "./useSceneVars";

/**
 * The signature move. A tall section pins a full-screen door (the Shohi Zinda
 * portal, split down its own seam into two leaves). Scroll swings the leaves
 * open in depth; the greeting painted across the seam breaks in half with them;
 * behind, the courtyard settles and the hosts' faces rise.
 *
 *   --o  door opening, eased        p 0.14 → 0.62  (the first 14% is held shut)
 *   --f  faces arriving, eased      p 0.42 → 0.82
 *   --d  leaves fading once open    p 0.60 → 0.74
 */
const writeGate = (el: HTMLElement, p: number) => {
  el.style.setProperty("--o", smooth(ramp(p, 0.14, 0.62)).toFixed(4));
  el.style.setProperty("--f", smooth(ramp(p, 0.42, 0.82)).toFixed(4));
  el.style.setProperty("--d", ramp(p, 0.6, 0.74).toFixed(4));
};

export default function Gate({
  greeting,
  heading,
  body,
  faces,
}: {
  greeting: string;
  heading: React.ReactNode;
  body: string;
  faces: { id: string; src: string; name: string }[];
}) {
  const ref = useRef<HTMLElement>(null);
  useSceneVars(ref, "pinned", writeGate);

  const leaf = (side: "l" | "r") => (
    <div className={`v2g__leaf v2g__leaf--${side}`}>
      <div className="v2g__leaf-img">
        <Image
          src="/images/loca/sam-shohizinda.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_60%]"
        />
      </div>
      <span className="v2g__greet">{greeting}</span>
    </div>
  );

  return (
    <section ref={ref} aria-labelledby="v2-gate-title" data-folio="3" data-tone="dark" className="v2g">
      <div className="v2g__stage">
        <div className="v2g__court">
          <div className="v2g__court-inner">
            <h2 id="v2-gate-title" className="v2g__title">
              {heading}
            </h2>
            <p className="v2g__body">{body}</p>
            {faces.length > 0 && (
              <ul className="v2g__faces">
                {faces.map((f, i) => (
                  <li key={f.id} style={{ "--i": i } as React.CSSProperties}>
                    <Image
                      src={f.src}
                      alt={f.name}
                      width={220}
                      height={275}
                      className="v2g__face"
                    />
                    <span className="v2g__face-name">{f.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* The greeting is also readable as text for assistive tech, once. */}
        <p className="sr-only">{greeting}</p>
        <div className="v2g__doors" aria-hidden>
          {leaf("l")}
          {leaf("r")}
        </div>
      </div>
    </section>
  );
}
