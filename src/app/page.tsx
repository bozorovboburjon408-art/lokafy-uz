"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import GuestNotes from "@/components/GuestNotes";
import RollButton from "@/components/RollButton";
import HostCard from "@/components/app/HostCard";
import { DemoBanner } from "@/components/app/ui";
import { GUEST_NOTES } from "@/lib/guest-notes";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityContent } from "@/lib/i18n";
import { CITY_CATALOG } from "@/types/lokafy";
import { api, type Host } from "@/lib/api";
import { CITIES } from "@/lib/geo";

const chip =
  "inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer";

const requestHref = (city?: string) => (city ? `/request/new?city=${city}` : "/request/new");

export default function LokafyHomePage() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [hosts, setHosts] = useState<Host[]>([]);
  const [hostsLoading, setHostsLoading] = useState(true);
  const [heroCity, setHeroCity] = useState<string>("");
  const [hostCityFilter, setHostCityFilter] = useState<string>("ALL");
  const [knockAt, setKnockAt] = useState<{ x: number; y: number } | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    api
      .listHosts({})
      .then((h) => {
        if (!cancelled) setHosts(h);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setHostsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (hostsLoading) return;
    const hash = window.location.hash;
    if (hash === "#lokafyers" || hash === "#how-it-works") {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto" }));
      }
    }
  }, [hostsLoading]);

  // Find: a circle spreads from the button, then the request form opens for that city.
  const find = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const href = requestHref(heroCity || undefined);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    if (reduce || !submitter) {
      router.push(href);
      return;
    }
    const r = submitter.getBoundingClientRect();
    setKnockAt({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    router.prefetch(href);
    window.setTimeout(() => router.push(href), 520);
  };

  const displayedHosts =
    hostCityFilter === "ALL"
      ? hosts
      : hosts.filter((h) => h.city === hostCityFilter);
  const countByCity = (city: string) =>
    hosts.filter((h) => h.city === city).length;

  // Real figures from the catalogue and the hosts the API returns.
  const languageCount = useMemo(
    () => new Set(hosts.flatMap((h) => h.languages.map((l) => l.code))).size,
    [hosts]
  );
  const stats = [
    { value: CITIES.length, label: t.home.statCities },
    { value: hostsLoading ? "–" : hosts.length, label: t.home.statHosts },
    { value: hostsLoading ? "–" : languageCount, label: t.home.statLangs },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <LokafyNavbar />

      <main className="grow">
        {/* ================= HERO ================= */}
        <section
          aria-labelledby="hero-title"
          className="relative min-h-[100dvh] flex flex-col overflow-hidden text-white"
        >
          <Image
            src="/images/loca/sam-registan.webp"
            alt={t.hero.imgAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_55%]"
          />
          <div className="absolute inset-0 bg-brand/45 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/10 to-brand-deep/85" />

          <div className="relative flex-1 flex flex-col items-center justify-center text-center px-5 pt-32 pb-10">
            <h1
              id="hero-title"
              className="rise font-display font-extrabold uppercase leading-[0.82] tracking-[-0.045em] text-[clamp(5.5rem,21vw,19rem)]"
            >
              {t.home.heroWord}
            </h1>
            <p className="rise rise-2 mt-6 max-w-[36ch] text-lg md:text-xl leading-snug text-white/95">
              {t.home.heroLead}
            </p>
          </div>

          {/* Glass finder */}
          <form
            onSubmit={find}
            className="rise rise-3 relative mx-auto mb-8 md:mb-12 w-[calc(100%-2.5rem)] max-w-5xl glass rounded-[28px] p-3 md:p-4 flex flex-col lg:flex-row lg:items-center gap-3"
          >
            <fieldset className="flex-1 min-w-0">
              <legend className="sr-only">{t.home.cityLegend}</legend>
              <div className="flex gap-2 overflow-x-auto lg:flex-wrap -mx-1 px-1 pb-1 lg:pb-0">
                {CITIES.map((c) => {
                  const on = heroCity === c.id;
                  return (
                    <label key={c.id} className="shrink-0">
                      <input
                        type="radio"
                        name="hero-city"
                        value={c.id}
                        checked={on}
                        onChange={() => setHeroCity(c.id)}
                        className="peer sr-only"
                      />
                      <span
                        className={`${chip} peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sun ${
                          on
                            ? "bg-white text-navy"
                            : "bg-white/12 text-white hover:bg-white/22"
                        }`}
                      >
                        {c.name[locale]}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <RollButton type="submit" className="w-full lg:w-auto justify-between">
              {t.home.find}
            </RollButton>
          </form>
        </section>

        {/* ================= STATEMENT ================= */}
        <section className="max-w-[1320px] mx-auto w-full px-5 md:px-10 pt-24 md:pt-36 pb-20 md:pb-28">
          <h2 className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.035em] text-[clamp(2.75rem,7.4vw,7.25rem)] max-w-[14ch] text-balance">
            {t.home.statementA}{" "}
            <span className="text-brand">{t.home.statementB}</span>
          </h2>

          <div className="mt-16 md:mt-24 grid md:grid-cols-[1fr_1.15fr] gap-12 md:gap-20 items-end">
            <dl className="grid grid-cols-3 gap-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display font-bold text-[clamp(2.75rem,5vw,4.5rem)] leading-none tracking-[-0.03em] tabular-nums">
                    {s.value}
                  </dd>
                  <dd className="mt-2 text-muted text-sm md:text-base">
                    {s.label}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.35] font-medium tracking-[-0.01em] max-w-[40ch]">
              {t.home.manifesto.split(" ").map((word, i) => (
                <span key={i} className="fill-word">
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* ================= TWO WAYS (navy) ================= */}
        <section
          id="how-it-works"
          className="scroll-mt-[96px] bg-brand text-white py-20 md:py-28"
        >
          <div className="max-w-[1320px] mx-auto px-5 md:px-10">
            <h2 className="font-display font-bold text-[clamp(2.25rem,4.6vw,4rem)] leading-[1] tracking-[-0.03em]">
              {t.home.waysHeading}
            </h2>

            <div className="mt-12 grid md:grid-cols-2 gap-5">
              <article className="glass-dark rounded-[24px] p-7 md:p-10 flex flex-col">
                <span className="tag text-lake-light">[ {t.home.wayDirectTag} ]</span>
                <h3 className="mt-6 font-display font-bold text-3xl md:text-[2.5rem] leading-[1.05] tracking-[-0.02em]">
                  {t.home.wayDirectTitle}
                </h3>
                <p className="mt-4 text-white/85 text-lg leading-relaxed max-w-[44ch]">
                  {t.home.wayDirectBody}
                </p>
                <div className="mt-auto pt-10 flex flex-wrap items-center justify-between gap-5">
                  <div className="flex -space-x-3">
                    {hosts.slice(0, 5).map((h) => (
                      <Image
                        key={h.id}
                        src={h.photoUrl}
                        alt=""
                        width={52}
                        height={52}
                        className="w-[52px] h-[52px] rounded-full object-cover object-top ring-4 ring-brand-deep"
                      />
                    ))}
                  </div>
                  <RollButton href="#lokafyers" tone="white">
                    {t.home.wayDirectLink}
                  </RollButton>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[24px] p-7 md:p-10 flex flex-col bg-brand-deep">
                <span className="tag text-white/90">[ {t.home.wayOpenTag} ]</span>
                <h3 className="mt-6 font-display font-bold text-3xl md:text-[2.5rem] leading-[1.05] tracking-[-0.02em]">
                  {t.home.wayOpenTitle}
                </h3>
                <p className="mt-4 text-white/90 text-lg leading-relaxed max-w-[44ch]">
                  {t.home.wayOpenBody}
                </p>
                <div className="mt-auto pt-10 flex flex-wrap items-center justify-between gap-5">
                  <div className="flex flex-wrap gap-2">
                    {CITIES.slice(0, 3).map((c) => (
                      <span key={c.id} className="glass rounded-full px-3.5 py-1.5 text-sm font-semibold">
                        {c.name[locale]}
                      </span>
                    ))}
                  </div>
                  <RollButton href="/request/new">{t.home.wayOpenLink}</RollButton>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ================= PEOPLE ================= */}
        <section
          id="lokafyers"
          className="scroll-mt-[96px] py-20 md:py-28"
        >
          <div className="max-w-[1320px] mx-auto px-5 md:px-10">
            <h2 className="font-display font-bold text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.035em]">
              {t.home.peopleA}{" "}
              <em className="font-serif font-normal italic tracking-[-0.01em]">
                {t.home.peopleB}
              </em>
            </h2>

            <div
              role="group"
              aria-label={t.home.cityLegend}
              className="mt-10 flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap"
            >
              {[{ key: "ALL", label: t.common.all as string, n: hosts.length }]
                .concat(
                  CITIES.map((c) => ({
                    key: c.id,
                    label: c.name[locale],
                    n: countByCity(c.id),
                  }))
                )
                .map((f) => {
                  const on = hostCityFilter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setHostCityFilter(f.key)}
                      className={`${chip} shrink-0 ${
                        on
                          ? "bg-brand text-white"
                          : "bg-card border border-line text-ink hover:bg-ink/5"
                      }`}
                    >
                      {f.label}
                      <span className="opacity-70 tabular-nums">{f.n}</span>
                    </button>
                  );
                })}
            </div>

            {hostsLoading ? (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="aspect-[4/5] rounded-[24px] bg-ink/5 animate-pulse" />
                ))}
              </div>
            ) : displayedHosts.length === 0 ? (
              <div className="mt-12 card rounded-[24px] p-8 md:p-10 max-w-2xl">
                <h3 className="font-display font-bold text-3xl">
                  {t.lokafyersSection.emptyTitle}
                </h3>
                <p className="mt-3 text-muted text-lg leading-relaxed">
                  {t.lokafyersSection.emptyBody}
                </p>
                <div className="mt-6">
                  <RollButton
                    href={requestHref(
                      hostCityFilter === "ALL" ? undefined : hostCityFilter
                    )}
                  >
                    {t.home.wayOpenLink}
                  </RollButton>
                </div>
              </div>
            ) : (
              <ul className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {displayedHosts.map((host) => (
                  <HostCard key={host.id} host={host} />
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* ================= CITIES (navy) ================= */}
        <section className="bg-brand-deep text-white py-20 md:py-28">
          <div className="max-w-[1320px] mx-auto px-5 md:px-10 flex items-end justify-between gap-6">
            <h2 className="font-display font-bold text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] tracking-[-0.035em]">
              {t.home.lanesA}{" "}
              <em className="font-serif font-normal italic tracking-[-0.01em]">
                {t.home.lanesB}
              </em>
            </h2>
            <Link
              href="/cities"
              className="hidden sm:inline-flex font-semibold text-sun hover:underline whitespace-nowrap pb-3"
            >
              {t.home.lanesLink}
            </Link>
          </div>

          <ul className="lane mt-12 flex gap-5 overflow-x-auto px-5 md:px-10 xl:px-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] scroll-px-5 md:scroll-px-10 xl:scroll-px-[max(2.5rem,calc((100vw-1320px)/2+2.5rem))] pb-6">
            {CITY_CATALOG.map((city) => {
              const c = localizeCityContent(city, locale);
              return (
                <li key={city.slug} className="shrink-0 w-[78vw] sm:w-[340px]">
                  <Link href={`/cities/${city.slug}`} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-navy-2">
                      <Image
                        src={city.coverImage}
                        alt={c.name}
                        fill
                        sizes="340px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy/70 to-transparent" />
                      <div className="glass absolute left-3 right-3 bottom-3 rounded-[18px] px-4 py-3">
                        <span className="block font-display font-bold text-2xl leading-tight">
                          {c.name}
                        </span>
                        <span className="block mt-1 text-sm text-white/90 leading-snug line-clamp-2">
                          {c.shortDesc}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="sm:hidden px-5 mt-4">
            <Link href="/cities" className="font-semibold text-sun hover:underline">
              {t.home.lanesLink}
            </Link>
          </div>
        </section>

        <GuestNotes notes={GUEST_NOTES} />

        {/* ================= HOST CTA ================= */}
        <section className="relative overflow-hidden text-white">
          <Image
            src="/images/loca/namangan-valley.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-brand/55 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-brand-deep/35 to-brand/40" />
          <div className="relative max-w-[1320px] mx-auto px-5 md:px-10 py-28 md:py-40">
            <h2 className="font-display font-bold text-[clamp(3rem,7vw,6.5rem)] leading-[0.95] tracking-[-0.035em] max-w-[13ch]">
              {t.home.hostA}{" "}
              <em className="font-serif font-normal italic tracking-[-0.01em]">
                {t.home.hostB}
              </em>
            </h2>
            <p className="mt-6 text-lg md:text-xl text-white/95 max-w-[42ch] leading-relaxed">
              {t.home.hostBody}
            </p>
            <div className="mt-10">
              <RollButton href="/auth/register?role=HOST">
                {t.hostCta.button}
              </RollButton>
            </div>
          </div>
        </section>
      </main>

      <LokafyFooter />
      <DemoBanner />

      {knockAt && (
        <div
          aria-hidden
          className="knock"
          style={
            {
              "--kx": `${knockAt.x}px`,
              "--ky": `${knockAt.y}px`,
            } as React.CSSProperties
          }
        />
      )}
    </div>
  );
}
