"use client";

import { useEffect, useState } from "react";
import { FOLIO, ROMAN } from "./copy";
import type { Locale } from "@/lib/i18n";

/**
 * Margin folio, like a printed book: the chapter you are reading, set
 * vertically in the left margin. Desktop only; it turns light on dark grounds.
 */
export default function Folio({ locale }: { locale: Locale }) {
  const [at, setAt] = useState({ i: 0, n: 0, dark: false });

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-folio]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          const i = Number(el.dataset.folio);
          setAt({ i, n: Number(el.dataset.num ?? i), dark: el.dataset.tone === "dark" });
        }
      },
      // A one-pixel reading line a fifth of the way down the viewport.
      { rootMargin: "-20% 0px -80% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const label = FOLIO[locale][at.i] ?? "";
  return (
    <div className={`v2-folio ${at.dark ? "is-dark" : ""}`} aria-hidden>
      <span key={at.i} className="v2-folio__text">
        {ROMAN[at.n] ? `${ROMAN[at.n]} · ` : ""}
        {label}
      </span>
    </div>
  );
}
