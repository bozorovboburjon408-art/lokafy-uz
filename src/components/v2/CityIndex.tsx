"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface CityRow {
  slug: string;
  name: string;
  region: string;
  shortDesc: string;
  image: string;
}

/**
 * An atlas index on the ink ground. Desktop: names run down the right page and
 * a sticky plate on the left page shows whichever city sits at the reading line
 * (or is hovered / focused). Mobile: each row carries its own photograph.
 */
export default function CityIndex({ rows, heading, allLink }: { rows: CityRow[]; heading: React.ReactNode; allLink: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    list.querySelectorAll<HTMLElement>("[data-i]").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [rows.length]);

  return (
    <section aria-labelledby="v2-cities-title" data-folio="4" data-tone="dark" className="v2c">
      <div className="v2-wrap">
        <header className="v2c__head">
          <p className="v2-intertitle">IV</p>
          <h2 id="v2-cities-title" className="v2c__title">
            {heading}
          </h2>
          {allLink}
        </header>

        <div className="v2c__grid">
          <div className="v2c__plate" aria-hidden>
            {rows.map((r, i) => (
              <Image
                key={r.slug}
                src={r.image}
                alt=""
                fill
                sizes="45vw"
                className={`v2c__plate-img ${i === active ? "is-on" : ""}`}
              />
            ))}
          </div>

          <ol ref={listRef} className="v2c__list">
            {rows.map((r, i) => (
              <li key={r.slug} data-i={i} className={i === active ? "is-on" : ""}>
                <Link
                  href={`/cities/${r.slug}`}
                  className="v2c__row group"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="v2c__thumb">
                    <Image src={r.image} alt="" fill sizes="92vw" className="object-cover" />
                  </span>
                  <span className="v2c__name">
                    {r.name}
                    <ArrowUpRight className="v2c__arrow" aria-hidden strokeWidth={1.6} />
                  </span>
                  <span className="v2c__region">{r.region}</span>
                  <span className="v2c__desc">{r.shortDesc}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
