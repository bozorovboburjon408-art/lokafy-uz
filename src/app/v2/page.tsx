"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import RollButton from "@/components/RollButton";
import HostCard from "@/components/app/HostCard";
import { DemoBanner } from "@/components/app/ui";
import { GUEST_NOTES } from "@/lib/guest-notes";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityContent, localizeCityName } from "@/lib/i18n";
import { CITY_CATALOG } from "@/types/lokafy";
import { api, type Host } from "@/lib/api";
import { CITIES } from "@/lib/geo";
import TitleSpread from "@/components/v2/TitleSpread";
import Gate from "@/components/v2/Gate";
import CityIndex from "@/components/v2/CityIndex";
import Folio from "@/components/v2/Folio";
import "@/components/v2/v2.css";

const requestHref = (city?: string) => (city ? `/request/new?city=${city}` : "/request/new");

/**
 * Landing, variant 2: "daftar", a chaptered travel journal.
 * Same content and links as `/`, different grammar. See
 * scrollcraft/builds/meezbon-v2/BRIEF.md for the brief and the score.
 */
export default function LandingV2() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [hosts, setHosts] = useState<Host[]>([]);
  const [hostsLoading, setHostsLoading] = useState(true);
  const [heroCity, setHeroCity] = useState<string>("");
  const [hostCityFilter, setHostCityFilter] = useState<string>("ALL");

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
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: "auto" }));
    }
  }, [hostsLoading]);

  const find = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    router.push(requestHref(heroCity || undefined));
  };

  const languageCount = useMemo(
    () => new Set(hosts.flatMap((h) => h.languages.map((l) => l.code))).size,
    [hosts]
  );
  const displayedHosts =
    hostCityFilter === "ALL" ? hosts : hosts.filter((h) => h.city === hostCityFilter);
  const countByCity = (city: string) => hosts.filter((h) => h.city === city).length;

  const cityRows = CITY_CATALOG.map((city) => {
    const c = localizeCityContent(city, locale);
    return { slug: city.slug, name: c.name, region: c.region, shortDesc: c.shortDesc, image: city.coverImage };
  });

  const samarkand = CITIES.find((c) => c.id === "samarkand");

  return (
    <div className="v2 min-h-screen flex flex-col bg-surface text-ink">
      <LokafyNavbar />
      <Folio locale={locale} />

      <main className="grow">
        {/* ============ COVER: title spread ============ */}
        <TitleSpread
          word={t.home.heroWord}
          plateAlt={t.hero.imgAlt}
          printCaption={samarkand ? `${samarkand.name[locale]}, ${samarkand.region[locale]}` : ""}
        >
          <p className="v2h__lead">{t.home.heroLead}</p>
          <form onSubmit={find} className="v2h__finder">
            <fieldset>
              <legend className="v2h__legend">{t.home.cityLegend}</legend>
              <div className="v2h__cities">
                {CITIES.map((c) => (
                  <label key={c.id}>
                    <input
                      type="radio"
                      name="v2-city"
                      value={c.id}
                      checked={heroCity === c.id}
                      onChange={() => setHeroCity(c.id)}
                      className="peer sr-only"
                    />
                    <span className="v2h__city">{c.name[locale]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <RollButton type="submit">{t.home.find}</RollButton>
          </form>
        </TitleSpread>

        {/* ============ I: the neighbour ============ */}
        <section aria-labelledby="v2-statement" data-folio="1" className="v2-ch v2-ch--white">
          <div className="v2-wrap">
            <p className="v2-intertitle">I</p>
            <h2 id="v2-statement" className="v2-statement">
              {t.home.statementA} <em>{t.home.statementB}</em>
            </h2>
            <div className="v2-statement__cols">
              <p className="v2-manifesto">{t.home.manifesto}</p>
              <p className="v2-tally">
                <span>
                  <b>{CITIES.length}</b> {t.home.statCities}
                </span>
                <span>
                  <b>{hostsLoading ? "–" : hosts.length}</b> {t.home.statHosts}
                </span>
                <span>
                  <b>{hostsLoading ? "–" : languageCount}</b> {t.home.statLangs}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* ============ II: two steps inside (the quiet before the gate) ============ */}
        <section id="how-it-works" aria-labelledby="v2-ways" data-folio="2" className="v2-ch scroll-mt-[96px]">
          <div className="v2-wrap">
            <p className="v2-intertitle">II</p>
            <h2 id="v2-ways" className="v2-h2">
              {t.home.waysHeading}
            </h2>
            <ol className="v2-steps">
              <li>
                <span className="v2-steps__n" aria-hidden>
                  1
                </span>
                <p className="v2-tag">{t.home.wayDirectTag}</p>
                <h3 className="v2-steps__title">{t.home.wayDirectTitle}</h3>
                <p className="v2-steps__body">{t.home.wayDirectBody}</p>
                <a href="#lokafyers" className="v2-textlink">
                  {t.home.wayDirectLink}
                  <ArrowUpRight aria-hidden className="w-4 h-4" strokeWidth={2} />
                </a>
              </li>
              <li>
                <span className="v2-steps__n" aria-hidden>
                  2
                </span>
                <p className="v2-tag">{t.home.wayOpenTag}</p>
                <h3 className="v2-steps__title">{t.home.wayOpenTitle}</h3>
                <p className="v2-steps__body">{t.home.wayOpenBody}</p>
                <Link href="/request/new" className="v2-textlink">
                  {t.home.wayOpenLink}
                  <ArrowUpRight aria-hidden className="w-4 h-4" strokeWidth={2} />
                </Link>
              </li>
            </ol>
          </div>
        </section>

        {/* ============ III: the gate (peak) ============ */}
        <Gate
          greeting={t.home.welcome}
          heading={
            <>
              <span className="v2-intertitle v2-intertitle--light">III</span>
              {t.home.peopleHeading}
            </>
          }
          body={t.home.wayDirectBody}
          faces={hosts.slice(0, 5).map((h) => ({ id: h.id, src: h.photoUrl, name: h.firstName }))}
        />

        {/* The courtyard: every host, filterable by city. */}
        <section id="lokafyers" aria-labelledby="v2-people" data-folio="3" className="v2-ch v2-court scroll-mt-[96px]">
          <div className="v2-wrap">
            <h2 id="v2-people" className="v2-h2">
              {t.home.peopleA} <em>{t.home.peopleB}</em>
            </h2>
            <div role="group" aria-label={t.home.cityLegend} className="v2-filter">
              {[{ key: "ALL", label: t.common.all as string, n: hosts.length }]
                .concat(CITIES.map((c) => ({ key: c.id, label: c.name[locale], n: countByCity(c.id) })))
                .map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={hostCityFilter === f.key}
                    onClick={() => setHostCityFilter(f.key)}
                    className="v2-filter__btn"
                  >
                    {f.label}
                    <sup className="tabular-nums">{f.n}</sup>
                  </button>
                ))}
            </div>

            {hostsLoading ? (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="aspect-[4/5] rounded-[24px] bg-ink/5 animate-pulse" />
                ))}
              </div>
            ) : displayedHosts.length === 0 ? (
              <div className="mt-12 max-w-2xl border-t border-ink/15 pt-8">
                <h3 className="font-display font-bold text-3xl">{t.lokafyersSection.emptyTitle}</h3>
                <p className="mt-3 text-muted text-lg leading-relaxed">{t.lokafyersSection.emptyBody}</p>
                <Link
                  href={requestHref(hostCityFilter === "ALL" ? undefined : hostCityFilter)}
                  className="v2-textlink mt-6"
                >
                  {t.home.wayOpenLink}
                  <ArrowUpRight aria-hidden className="w-4 h-4" strokeWidth={2} />
                </Link>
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

        {/* ============ IV: cities, an atlas index ============ */}
        <CityIndex
          rows={cityRows}
          heading={
            <>
              {t.home.lanesA} <em>{t.home.lanesB}</em>
            </>
          }
          allLink={
            <Link href="/cities" className="v2-textlink v2-textlink--light">
              {t.home.lanesLink}
              <ArrowUpRight aria-hidden className="w-4 h-4" strokeWidth={2} />
            </Link>
          }
        />

        {/* ============ V: guestbook (only real notes; hidden while empty) ============ */}
        {GUEST_NOTES.length > 0 && (
          <section aria-labelledby="v2-guests" data-folio="5" className="v2-ch v2-ch--white">
            <div className="v2-wrap">
              <p className="v2-intertitle">V</p>
              <h2 id="v2-guests" className="v2-h2">
                {t.home.guestbookHeading}
              </h2>
              <ul className="v2-notes">
                {GUEST_NOTES.slice(0, 6).map((n) => (
                  <li key={n.id}>
                    <blockquote>“{n.quote}”</blockquote>
                    <p className="v2-notes__by">
                      <b>{n.name}</b>, {n.from} · {localizeCityName(n.city, locale)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* ============ VI: colophon, the host invitation ============ */}
        <section aria-labelledby="v2-host" data-folio="6"
          data-num={GUEST_NOTES.length > 0 ? 6 : 5}
          data-tone="dark"
          className="v2-close">
          <div className="v2-wrap v2-close__grid">
            <div>
              <p className="v2-intertitle v2-intertitle--light">{GUEST_NOTES.length > 0 ? "VI" : "V"}</p>
              <h2 id="v2-host" className="v2-close__title">
                {t.home.hostA} <em>{t.home.hostB}</em>
              </h2>
              <p className="v2-close__body">{t.home.hostBody}</p>
              <Link href="/auth/register?role=HOST" className="v2-close__cta">
                {t.hostCta.button}
                <ArrowUpRight aria-hidden className="w-6 h-6" strokeWidth={1.8} />
              </Link>
            </div>
            <figure className="v2-close__print">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/images/loca/namangan-valley.webp"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 34vw, 90vw"
                  className="object-cover"
                />
              </div>
              <figcaption>{CITIES.find((c) => c.id === "namangan")?.name[locale] ?? ""}</figcaption>
            </figure>
          </div>
        </section>
      </main>

      <LokafyFooter />
      <DemoBanner />
    </div>
  );
}
