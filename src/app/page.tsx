"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useLanguage } from "@/context/LanguageContext";
import {
  localizeCategoryName,
  localizeCityName,
  localizePhotoReview,
} from "@/lib/i18n";
import {
  CITY_CATALOG,
  HostProfileItem,
  PHOTO_REVIEWS,
  UZ_CITIES,
} from "@/types/lokafy";

export default function LokafyHomePage() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [hosts, setHosts] = useState<HostProfileItem[]>([]);
  const [hostsLoading, setHostsLoading] = useState(true);
  const [heroCity, setHeroCity] = useState<string>("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [hostCityFilter, setHostCityFilter] = useState<string>("ALL");
  const [reviewSlide, setReviewSlide] = useState(0);
  const [selectedHost, setSelectedHost] = useState<HostProfileItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) {
          setHosts(d.hosts || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) {
          setHostsLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-align anchor scroll once bootstrap hosts finish loading
  useEffect(() => {
    if (hostsLoading) return;
    const hash = window.location.hash;
    if (hash === "#lokafyers" || hash === "#how-it-works") {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "auto" });
        });
      }
    }
  }, [hostsLoading]);

  // Close host detail modal on Escape key
  useEffect(() => {
    if (!selectedHost) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedHost(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedHost]);

  const query = heroCity.trim().toLowerCase();
  const matchingCities = UZ_CITIES.filter((c) => {
    if (!query) return true;
    return (
      c.toLowerCase().includes(query) ||
      localizeCityName(c, locale).toLowerCase().includes(query)
    );
  });

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen =
      UZ_CITIES.find(
        (c) =>
          c.toLowerCase() === query ||
          localizeCityName(c, locale).toLowerCase() === query
      ) ||
      matchingCities[0] ||
      "Samarqand";
    router.push(`/booking?city=${encodeURIComponent(chosen)}`);
  };

  const displayedHosts =
    hostCityFilter === "ALL"
      ? hosts
      : hosts.filter((h) => h.city === hostCityFilter);

  const countByCity = (city: string) =>
    hosts.filter((h) => h.city === city).length;

  const localizedReviews = PHOTO_REVIEWS.map((rev) =>
    localizePhotoReview(rev, locale)
  );
  const totalSlides = Math.ceil(localizedReviews.length / 3);
  const visibleReviewSlice = localizedReviews.slice(
    reviewSlide * 3,
    reviewSlide * 3 + 3
  );

  return (
    <div className="min-h-screen flex flex-col bg-white font-nunito text-[#444]">
      <LokafyNavbar transparentOnTop={true} />

      <main className="grow">
        {/* ================= HERO SECTION (Exact lokafy.com layout) ================= */}
        <div className="relative h-screen min-h-[620px] overflow-hidden">
          <img
            src="/images/loca/sam-registan.webp"
            alt={t.hero.imgAlt}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/50" />

          <div className="absolute inset-0 flex items-center lg:items-start justify-center h-full w-full lg:pt-56 px-6">
            <div className="text-center text-white max-w-4xl w-full">
              <h1
                className="mb-2 text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-bold tracking-tight font-league"
                style={{ textShadow: "1px 1px 3px rgba(0, 0, 0, 0.7)" }}
              >
                {t.hero.title}
              </h1>
              <p
                className="text-xl sm:text-2xl md:text-3xl xl:text-4xl mb-14 md:mb-24 font-nunito"
                style={{ textShadow: "1px 1px 3px rgba(0, 0, 0, 1)" }}
              >
                {t.hero.subtitle}
              </p>

              {/* Joined City Input + Pink CTA Button */}
              <form
                onSubmit={handleHeroSearch}
                className="max-w-2xl mx-auto flex flex-col md:flex-row gap-3 md:gap-0 relative text-left"
              >
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={heroCity}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() =>
                      setTimeout(() => setShowSuggestions(false), 180)
                    }
                    onChange={(e) => {
                      setHeroCity(e.target.value);
                      setShowSuggestions(true);
                    }}
                    placeholder={t.hero.searchPlaceholder}
                    aria-label={t.hero.searchAria}
                    className="w-full h-[50px] px-4 bg-white text-[#333] text-base rounded md:rounded-e-none border border-gray-300 focus:outline-none focus:border-[#0aa6bf]"
                  />

                  {showSuggestions && matchingCities.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gray-200 rounded shadow-lg z-30 overflow-hidden">
                      {matchingCities.map((c) => (
                        <button
                          type="button"
                          key={c}
                          onMouseDown={() => {
                            setHeroCity(localizeCityName(c, locale));
                            router.push(
                              `/booking?city=${encodeURIComponent(c)}`
                            );
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-[#444] hover:bg-gray-50 hover:text-[#0aa6bf] font-semibold flex items-center justify-between cursor-pointer"
                        >
                          <span>{localizeCityName(c, locale)}</span>
                          <span className="text-xs text-gray-400">
                            {t.common.uzbekistan}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  style={{
                    borderRight: "2px solid #ed327d",
                    textShadow: "0 1px 2px rgba(0, 0, 0, 0.6)",
                  }}
                  className="h-[50px] px-6 bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-semibold text-lg rounded md:rounded-s-none transition duration-300 shrink-0 cursor-pointer"
                >
                  {t.hero.cta}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* ================= SECTION 1: HOW IT WORKS ================= */}
        <section
          id="how-it-works"
          className="scroll-mt-[88px] container mx-auto px-6 py-14 md:py-20"
        >
          <h2 className="text-3xl md:text-5xl text-center font-bold font-league text-[#444] mb-10 md:mb-14">
            {t.howItWorks.heading}
          </h2>

          <div className="flex flex-col md:flex-row items-start justify-evenly gap-10">
            <div className="w-full md:w-1/4 text-center">
              <div className="h-40 w-40 mx-auto mb-3">
                <svg viewBox="0 0 160 160" className="w-full h-full">
                  <circle cx="80" cy="80" r="64" fill="#F4F9FA" />
                  <rect
                    x="44"
                    y="38"
                    width="72"
                    height="86"
                    rx="8"
                    fill="#ffffff"
                    stroke="#444"
                    strokeWidth="3.5"
                  />
                  <rect
                    x="56"
                    y="54"
                    width="48"
                    height="6"
                    rx="3"
                    fill="#0aa6bf"
                  />
                  <rect
                    x="56"
                    y="68"
                    width="36"
                    height="6"
                    rx="3"
                    fill="#fcc90f"
                  />
                  <rect
                    x="56"
                    y="82"
                    width="44"
                    height="6"
                    rx="3"
                    fill="#e5e7eb"
                  />
                  <circle cx="106" cy="108" r="18" fill="#ed327d" />
                  <path
                    d="M99 108l5 5 10-10"
                    stroke="#fff"
                    strokeWidth="3.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold my-2 text-[#555]">
                {t.howItWorks.step1Title}
              </h3>
              <p className="font-light text-[#6c6c73] text-base leading-relaxed">
                {t.howItWorks.step1Body}
              </p>
            </div>

            <div className="w-full md:w-1/4 text-center">
              <div className="h-40 w-40 mx-auto mb-3">
                <svg viewBox="0 0 160 160" className="w-full h-full">
                  <circle cx="80" cy="80" r="64" fill="#FFF9E6" />
                  <path
                    d="M38 56c0-8.8 7.2-16 16-16h44c8.8 0 16 7.2 16 16v28c0 8.8-7.2 16-16 16H68l-18 14V100c-6.6 0-12-5.4-12-12V56z"
                    fill="#fcc90f"
                    stroke="#444"
                    strokeWidth="3.5"
                  />
                  <circle cx="64" cy="70" r="4" fill="#444" />
                  <circle cx="78" cy="70" r="4" fill="#444" />
                  <circle cx="92" cy="70" r="4" fill="#444" />
                  <circle cx="114" cy="52" r="15" fill="#0aa6bf" />
                  <path
                    d="M114 44v9l6 4"
                    stroke="#fff"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold my-2 text-[#555]">
                {t.howItWorks.step2Title}
              </h3>
              <p className="font-light text-[#6c6c73] text-base leading-relaxed">
                {t.howItWorks.step2Body}
              </p>
            </div>

            <div className="w-full md:w-1/4 text-center">
              <div className="h-40 w-40 mx-auto mb-3">
                <svg viewBox="0 0 160 160" className="w-full h-full">
                  <circle cx="80" cy="80" r="64" fill="#EEFBF6" />
                  <path
                    d="M80 36c-19.8 0-36 16.2-36 36 0 26 36 56 36 56s36-30 36-56c0-19.8-16.2-36-36-36z"
                    fill="#3cba94"
                    stroke="#444"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx="80"
                    cy="72"
                    r="14"
                    fill="#fff"
                    stroke="#444"
                    strokeWidth="3"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold my-2 text-[#555]">
                {t.howItWorks.step3Title}
              </h3>
              <p className="font-light text-[#6c6c73] text-base leading-relaxed">
                {t.howItWorks.step3Body}
              </p>
            </div>
          </div>
        </section>

        {/* ================= SECTION 2: FEATURED CITIES ================= */}
        <section className="container mx-auto px-6 py-10 md:py-14">
          <h2 className="font-bold text-3xl md:text-5xl font-league text-center text-[#444] mb-8">
            {t.featuredCities.heading}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CITY_CATALOG.map((city) => {
              const cityLabel = localizeCityName(city.name, locale);
              return (
                <Link
                  key={city.slug}
                  href={`/cities/${city.slug}`}
                  className="relative overflow-hidden rounded-lg shadow-lg group block h-72"
                >
                  <img
                    src={city.coverImage}
                    alt={cityLabel}
                    className="h-72 w-full object-cover object-center transform transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-[hsla(0,0%,0%,0.35)] flex items-end justify-start">
                    <h3
                      className="m-6 text-xl font-bold text-white font-nunito"
                      style={{ textShadow: "0 1px 3px rgba(0,0,0,0.65)" }}
                    >
                      {cityLabel}
                    </h3>
                  </div>
                  <div className="absolute inset-0 opacity-0 transition duration-300 ease-in-out group-hover:opacity-100 bg-[hsla(0,0%,99.2%,0.12)]" />
                </Link>
              );
            })}
          </div>

          <div className="flex justify-center mt-8">
            <Link
              href="/cities"
              className="text-[#cc2a6b] font-semibold font-nunito transition-all px-6 py-3 border-2 border-[#cc2a6b] rounded-lg hover:text-white hover:bg-[#cc2a6b]"
            >
              {t.featuredCities.viewAll} →
            </Link>
          </div>
        </section>

        {/* ================= SECTION 3: PHOTO REVIEWS CAROUSEL ================= */}
        <section className="bg-[#F9FAFB] py-14 md:py-20">
          <div className="relative max-w-6xl mx-auto px-6">
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-10 font-league text-[#4F4F4F]">
              {t.reviewsSection.heading}
            </h2>

            <div className="relative">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {visibleReviewSlice.map((rev) => (
                  <Link
                    key={rev.id}
                    href="/reviews"
                    className="group bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200/80 h-full flex flex-col hover:shadow-md transition"
                  >
                    <div className="relative overflow-hidden aspect-[5/3] bg-gray-900">
                      <img
                        src={rev.image}
                        alt={rev.city}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1">
                        <span className="text-xs font-semibold text-white">
                          {rev.city}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1 text-black text-xs font-medium">
                        {rev.date}
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="text-[#098497] font-bold text-xl font-league leading-tight group-hover:text-[#076f80] transition-colors line-clamp-2 mb-3">
                        {rev.quoteTitle}
                      </h3>
                      <p className="text-gray-700 text-sm md:text-base leading-relaxed line-clamp-3 mb-4">
                        {rev.body}
                      </p>
                      <div className="mt-auto">
                        <p className="text-gray-500 text-sm mb-2">
                          - {rev.author}
                        </p>
                        <div className="text-[#fcc90f] text-sm tracking-wider">
                          ★★★★★
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Left / Right Nav Arrows */}
              <button
                type="button"
                aria-label={t.reviewsSection.prevAria}
                disabled={reviewSlide === 0}
                onClick={() => setReviewSlide((s) => Math.max(0, s - 1))}
                className="hidden xl:flex absolute -left-14 top-1/2 -translate-y-1/2 bg-white border-2 border-gray-300 hover:border-[#0aa6bf] disabled:opacity-40 rounded-full w-11 h-11 items-center justify-center shadow-md cursor-pointer disabled:cursor-not-allowed transition"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label={t.reviewsSection.nextAria}
                disabled={reviewSlide >= totalSlides - 1}
                onClick={() =>
                  setReviewSlide((s) => Math.min(totalSlides - 1, s + 1))
                }
                className="hidden xl:flex absolute -right-14 top-1/2 -translate-y-1/2 bg-white border-2 border-gray-300 hover:border-[#0aa6bf] disabled:opacity-40 rounded-full w-11 h-11 items-center justify-center shadow-md cursor-pointer disabled:cursor-not-allowed transition"
              >
                ›
              </button>
            </div>

            {/* Pagination Dots */}
            <div className="flex justify-center items-center gap-3 mt-8">
              {Array.from({ length: totalSlides }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`${i + 1}`}
                  onClick={() => setReviewSlide(i)}
                  className={`h-3 rounded-full transition-all duration-300 cursor-pointer ${
                    reviewSlide === i
                      ? "w-10 bg-[#098497] shadow"
                      : "w-3 bg-[#979797] hover:bg-gray-600"
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ================= SECTION 4: MEET OUR LOKAFYERS ================= */}
        <section
          id="lokafyers"
          className="scroll-mt-[88px] container mx-auto px-6 py-16 md:py-20"
        >
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-3xl md:text-5xl font-bold font-league text-[#444]">
              {t.lokafyersSection.heading}
            </h2>
            <p className="text-[#6c6c73] mt-2 leading-relaxed">
              {t.lokafyersSection.subtitlePrefix}{" "}
              <Link
                href="/booking"
                className="text-[#0aa6bf] font-semibold hover:underline"
              >
                {t.lokafyersSection.subtitleLink}
              </Link>
            </p>
          </div>

          {/* City Filter Tabs with counts */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            <button
              type="button"
              onClick={() => setHostCityFilter("ALL")}
              className={`px-4 py-1.5 rounded text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                hostCityFilter === "ALL"
                  ? "bg-[#0aa6bf] text-white"
                  : "bg-gray-100 text-[#555] hover:bg-gray-200"
              }`}
            >
              {t.common.all} ({hosts.length})
            </button>

            {UZ_CITIES.map((city) => {
              const count = countByCity(city);
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setHostCityFilter(city)}
                  className={`px-4 py-1.5 rounded text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                    hostCityFilter === city
                      ? "bg-[#0aa6bf] text-white"
                      : "bg-gray-100 text-[#555] hover:bg-gray-200"
                  }`}
                >
                  {localizeCityName(city, locale)} ({count})
                </button>
              );
            })}
          </div>

          {hostsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2, 3, 4, 5].map((skeletonIdx) => (
                <div
                  key={skeletonIdx}
                  className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm h-[420px] flex flex-col justify-between animate-pulse"
                >
                  <div className="h-52 bg-gray-200" />
                  <div className="p-6 space-y-3 flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                    <div className="h-3 bg-gray-100 rounded w-5/6" />
                  </div>
                  <div className="px-6 py-4 border-t border-gray-100 bg-[#FAFBFD] h-16" />
                </div>
              ))}
            </div>
          ) : displayedHosts.length === 0 ? (
            <div className="bg-[#F4F9FA] border border-[#0aa6bf]/25 rounded-xl p-10 text-center max-w-2xl mx-auto">
              <h3 className="font-league text-2xl font-bold text-[#444]">
                {t.lokafyersSection.emptyTitle}
              </h3>
              <p className="text-sm text-[#6c6c73] mt-2">
                {t.lokafyersSection.emptyBody}
              </p>
              <Link
                href={
                  hostCityFilter === "ALL"
                    ? "/booking"
                    : `/booking?city=${encodeURIComponent(hostCityFilter)}`
                }
                className="inline-block mt-5 bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-semibold px-6 py-2.5 rounded transition"
              >
                {t.lokafyersSection.companionBtn}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayedHosts.map((host) => {
                const localizedCity = localizeCityName(host.city, locale);

                return (
                  <div
                    key={host.id}
                    className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedHost(host)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedHost(host);
                          }
                        }}
                        className="relative h-64 overflow-hidden bg-gray-100 cursor-pointer group"
                      >
                        <img
                          src={
                            host.user.avatarUrl ||
                            "/images/loca/hosts/host-aziza.webp"
                          }
                          alt={host.user.fullName}
                          className="w-full h-full object-cover object-[center_20%] transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                          <div
                            className="text-white min-w-0 flex-1"
                            style={{
                              textShadow: "0 1px 3px rgba(0,0,0,0.85)",
                            }}
                          >
                            <div className="flex items-center gap-1.5 font-bold text-base leading-tight truncate">
                              <span>{host.user.fullName}</span>
                              <span
                                className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#3cba94] text-white text-[10px] shrink-0 font-bold"
                                title={t.common.verified}
                              >
                                ✓
                              </span>
                            </div>
                            <div className="text-xs text-white/90 truncate">
                              {localizedCity}
                            </div>
                          </div>
                          <span className="shrink-0 whitespace-nowrap bg-white/95 text-[#333] text-xs font-bold px-2.5 py-1 rounded shadow-sm">
                            <span className="text-[#fcc90f] mr-0.5">★</span>
                            {host.ratingAvg.toFixed(1)} ({host.reviewsCount})
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <p className="text-sm font-bold text-[#333] mb-1.5 leading-snug">
                          {host.tagline}
                        </p>
                        <p className="text-xs font-semibold text-[#0aa6bf] mb-3">
                          {t.common.languagesLabel}:{" "}
                          {host.languages.map((l) => l.langName).join(" · ")}
                        </p>
                        <p className="text-sm text-[#6c6c73] leading-relaxed line-clamp-3">
                          {host.bio}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-gray-100 bg-[#FAFBFD] flex items-center justify-between gap-3">
                      <div className="whitespace-nowrap">
                        <span className="text-lg font-bold text-[#444]">
                          ${host.hourlyRateUsd}
                        </span>
                        <span className="text-xs text-[#6c6c73]">
                          {" "}
                          {t.common.perHour}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedHost(host)}
                          className="px-3 py-2 rounded border border-gray-300 hover:border-[#0aa6bf] text-[#555] hover:text-[#0aa6bf] text-xs font-semibold transition cursor-pointer whitespace-nowrap"
                        >
                          {t.common.moreDetails}
                        </button>
                        <Link
                          href={`/booking?city=${encodeURIComponent(
                            host.city
                          )}&host=${encodeURIComponent(host.userId)}`}
                          className="px-4 py-2 rounded bg-[#ed327d] hover:bg-[#cc2a6b] text-white text-sm font-semibold transition whitespace-nowrap"
                        >
                          {t.common.choose}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Companion Broadcast CTA Card when filtering by city with < 3 hosts */}
              {hostCityFilter !== "ALL" && displayedHosts.length < 3 && (
                <div className="rounded-lg border-2 border-dashed border-[#0aa6bf]/40 bg-[#F4F9FA] p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#0aa6bf]/15 text-[#098497] mb-3">
                      {localizeCityName(hostCityFilter, locale)}
                    </span>
                    <h3 className="font-league text-2xl font-bold text-[#333] mb-2">
                      {t.lokafyersSection.companionTitle}
                    </h3>
                    <p className="text-sm text-[#6c6c73] leading-relaxed">
                      {t.lokafyersSection.companionDesc}
                    </p>
                  </div>
                  <Link
                    href={`/booking?city=${encodeURIComponent(hostCityFilter)}`}
                    className="mt-6 inline-block text-center bg-[#0aa6bf] hover:bg-[#098497] text-white font-semibold px-5 py-2.5 rounded text-sm transition"
                  >
                    {t.lokafyersSection.companionBtn}
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>

        {/* ================= SECTION 5: STATS STRIP ================= */}
        <section className="container mx-auto px-6 py-12 md:py-16 border-t border-gray-100">
          <h2 className="text-3xl md:text-5xl font-bold text-center font-league text-[#444] mb-12">
            {t.stats.heading}
          </h2>

          <div className="flex flex-wrap items-center justify-evenly">
            <div className="w-1/2 md:w-1/4 flex flex-col justify-center items-center mb-8">
              <svg viewBox="0 0 64 64" className="h-14 md:h-20 w-auto mb-2">
                <circle cx="32" cy="32" r="28" fill="#E6F7FA" />
                <circle cx="25" cy="26" r="6" fill="#0aa6bf" />
                <circle cx="39" cy="26" r="6" fill="#3cba94" />
                <path
                  d="M15 44c0-5.5 4.5-10 10-10s10 4.5 10 10"
                  fill="#0aa6bf"
                />
                <path
                  d="M29 44c0-5.5 4.5-10 10-10s10 4.5 10 10"
                  fill="#3cba94"
                />
              </svg>
              <h3 className="text-center text-2xl my-1 font-nunito font-extrabold text-[#333]">
                12,400+
              </h3>
              <p className="text-center font-bold text-[#6c6c73] text-sm">
                {t.stats.travelersConnected}
              </p>
            </div>

            <div className="w-1/2 md:w-1/4 flex flex-col justify-center items-center mb-8">
              <svg viewBox="0 0 64 64" className="h-14 md:h-20 w-auto mb-2">
                <circle cx="32" cy="32" r="28" fill="#FDEBF3" />
                <path
                  d="M32 14c-8.8 0-16 7.2-16 16 0 11.5 16 24 16 24s16-12.5 16-24c0-8.8-7.2-16-16-16z"
                  fill="#ed327d"
                />
                <circle cx="32" cy="30" r="6" fill="#fff" />
              </svg>
              <h3 className="text-center text-2xl my-1 font-nunito font-extrabold text-[#333]">
                6+
              </h3>
              <p className="text-center font-bold text-[#6c6c73] text-sm">
                {t.stats.citiesAndRegions}
              </p>
            </div>

            <div className="w-1/2 md:w-1/4 flex flex-col justify-center items-center mb-8">
              <svg viewBox="0 0 64 64" className="h-14 md:h-20 w-auto mb-2">
                <circle cx="32" cy="32" r="28" fill="#EEFBF6" />
                <circle cx="32" cy="24" r="8" fill="#3cba94" />
                <path
                  d="M18 46c0-7.7 6.3-14 14-14s14 6.3 14 14"
                  fill="#3cba94"
                />
              </svg>
              <h3 className="text-center text-2xl my-1 font-nunito font-extrabold text-[#333]">
                180+
              </h3>
              <p className="text-center font-bold text-[#6c6c73] text-sm">
                {t.stats.lokafyers}
              </p>
            </div>

            <div className="w-1/2 md:w-1/4 flex flex-col justify-center items-center mb-8">
              <svg viewBox="0 0 64 64" className="h-14 md:h-20 w-auto mb-2">
                <circle cx="32" cy="32" r="28" fill="#FFF9E6" />
                <path
                  d="M32 14l5.4 11 12.1 1.7-8.7 8.5 2 12.1L32 41.6l-10.8 5.7 2-12.1-8.7-8.5 12.1-1.7L32 14z"
                  fill="#fcc90f"
                />
              </svg>
              <h3 className="text-center text-2xl my-1 font-nunito font-extrabold text-[#333]">
                4.9 / 5
              </h3>
              <p className="text-center font-bold text-[#6c6c73] text-sm">
                {t.stats.avgRating}
              </p>
            </div>
          </div>
        </section>

        {/* ================= SECTION 6: PRESS STRIP ================= */}
        <section className="container mx-auto px-6 pb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-center text-[#4F4F4F] font-league mb-10">
            {t.press.heading}
          </h2>

          <div className="flex flex-wrap items-center justify-evenly gap-8 py-4 text-gray-400">
            {["Uzbekistan.travel", "Spot.uz", "Gazeta.uz", "Afisha.uz", "Kun.uz"].map(
              (outlet) => (
                <span
                  key={outlet}
                  className="font-league text-xl md:text-2xl font-bold tracking-tight text-gray-400 hover:text-[#444] transition-colors select-none"
                >
                  {outlet}
                </span>
              )
            )}
          </div>
        </section>

        {/* ================= BECOME A LOKAFYER CTA STRIP ================= */}
        <section className="bg-[#0aa6bf] text-white py-14">
          <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-league text-3xl md:text-4xl font-bold">
                {t.hostCta.heading}
              </h2>
              <p className="text-white/90 mt-1 text-base">
                {t.hostCta.subheading}
              </p>
            </div>
            <Link
              href="/auth/register?role=HOST"
              className="bg-white text-[#0aa6bf] hover:bg-gray-100 font-bold px-7 py-3 rounded shadow transition shrink-0"
            >
              {t.hostCta.button}
            </Link>
          </div>
        </section>
      </main>

      {/* ================= LOKAFYER DETAIL MODAL ================= */}
      {selectedHost && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedHost(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedHost.user.fullName}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 font-nunito"
          >
            <div className="relative h-64 bg-gray-100">
              <img
                src={
                  selectedHost.user.avatarUrl ||
                  "/images/loca/hosts/host-aziza.webp"
                }
                alt={selectedHost.user.fullName}
                className="w-full h-full object-cover object-[center_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedHost(null)}
                aria-label={t.common.close}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#333] font-bold flex items-center justify-center shadow cursor-pointer z-10"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                <div
                  className="text-white min-w-0 flex-1"
                  style={{ textShadow: "0 1px 3px rgba(0,0,0,0.85)" }}
                >
                  <div className="flex items-center gap-2">
                    <h3 className="font-league text-2xl font-bold leading-tight truncate">
                      {selectedHost.user.fullName}
                    </h3>
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#3cba94] text-white text-xs font-bold shrink-0"
                      title={t.common.verified}
                    >
                      ✓
                    </span>
                  </div>
                  <p className="text-xs text-white/90 truncate">
                    {localizeCityName(selectedHost.city, locale)}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap bg-white text-[#333] text-xs font-bold px-3 py-1 rounded shadow">
                  <span className="text-[#fcc90f] mr-0.5">★</span>
                  {selectedHost.ratingAvg.toFixed(1)} ({selectedHost.reviewsCount})
                </span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-[#EEFBF6] text-[#288f70] border border-[#3cba94]/30">
                  ✓ {t.common.verified}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#F4F9FA] text-[#098497] border border-[#0aa6bf]/20">
                  {t.lokafyersSection.responseFast}: ~{selectedHost.responseMins}{" "}
                  {t.lokafyersSection.minsUnit}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-gray-100 text-[#555]">
                  ${selectedHost.hourlyRateUsd} {t.common.perHour}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-base text-[#333] mb-1">
                  {selectedHost.tagline}
                </h4>
                <p className="text-sm text-[#555] leading-relaxed">
                  {selectedHost.bio}
                </p>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  {t.lokafyersSection.modalLanguages}
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedHost.languages.map((l) => (
                    <span
                      key={l.id}
                      className="px-3 py-1 rounded-md bg-gray-100 text-xs font-semibold text-[#444]"
                    >
                      {l.langName} · {l.level}
                    </span>
                  ))}
                </div>
              </div>

              {selectedHost.categories.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                    {t.lokafyersSection.modalInterests}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedHost.categories.map((c) => (
                      <span
                        key={c.category.id}
                        className="px-3 py-1 rounded-md bg-[#F4F9FA] border border-[#0aa6bf]/20 text-xs font-semibold text-[#098497]"
                      >
                        {localizeCategoryName(c.category, locale)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/booking?city=${encodeURIComponent(
                    selectedHost.city
                  )}&host=${encodeURIComponent(selectedHost.userId)}`}
                  onClick={() => setSelectedHost(null)}
                  className="flex-1 text-center py-2.5 px-5 rounded bg-[#ed327d] hover:bg-[#cc2a6b] text-white text-sm font-bold transition"
                >
                  {t.lokafyersSection.modalBookDirect}
                </Link>
                <Link
                  href={`/booking?city=${encodeURIComponent(selectedHost.city)}`}
                  onClick={() => setSelectedHost(null)}
                  className="text-center py-2.5 px-5 rounded border border-[#0aa6bf] text-[#0aa6bf] hover:bg-[#F4F9FA] text-sm font-bold transition"
                >
                  {t.lokafyersSection.modalOrBroadcast}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <LokafyFooter />
    </div>
  );
}
