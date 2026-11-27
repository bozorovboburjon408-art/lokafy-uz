"use client";

import React from "react";
import Link from "next/link";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import CityLokafyersClient from "@/components/CityLokafyersClient";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityContent, localizeCityName } from "@/lib/i18n";
import { CITY_CATALOG, CityCatalogItem } from "@/types/lokafy";

export default function CityDetailClient({ city }: { city: CityCatalogItem }) {
  const { locale, t } = useLanguage();
  const loc = localizeCityContent(city, locale);
  const otherCities = CITY_CATALOG.filter((c) => c.slug !== city.slug);

  return (
    <div className="min-h-screen flex flex-col bg-white font-nunito text-[#444]">
      <LokafyNavbar transparentOnTop={true} />

      <main className="grow">
        {/* City Hero */}
        <section className="relative h-[58vh] min-h-[420px] flex items-center justify-center overflow-hidden">
          <img
            src={city.heroImage}
            alt={loc.name}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/65" />

          <div className="relative z-10 text-center text-white px-6 max-w-3xl pt-14">
            <div className="text-xs font-bold uppercase tracking-widest text-white/80 mb-2">
              <Link href="/cities" className="hover:underline">
                {t.cityDetail.backToAll}
              </Link>{" "}
              / {loc.region}
            </div>
            <h1
              className="font-league text-4xl sm:text-6xl font-bold"
              style={{ textShadow: "1px 1px 3px rgba(0,0,0,0.75)" }}
            >
              {loc.name}
            </h1>
            <p className="text-lg md:text-2xl text-white/95 mt-2">
              {t.cityDetail.heroSubtitle}
            </p>
            <div className="mt-7">
              <Link
                href={`/booking?city=${encodeURIComponent(city.name)}`}
                className="inline-block bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-bold px-8 py-3 rounded shadow-lg transition"
              >
                {t.cityDetail.ctaPrimary}
              </Link>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-6 py-14 max-w-6xl space-y-14">
          {/* Experience + About */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h2 className="font-league text-3xl font-bold text-[#444] mb-3">
                {t.cityDetail.experiencePrefix} {loc.name}
              </h2>
              <p className="text-[#6c6c73] leading-relaxed">
                {t.cityDetail.experienceBody}
              </p>
            </div>
            <div>
              <h2 className="font-league text-3xl font-bold text-[#444] mb-3">
                {locale === "uz"
                  ? `${loc.name} ${t.cityDetail.aboutPrefix}`
                  : `${t.cityDetail.aboutPrefix} ${loc.name}`}
              </h2>
              <p className="text-[#6c6c73] leading-relaxed">{loc.about}</p>
            </div>
          </section>

          {/* Everything You Need to Know */}
          <section className="bg-[#F8FAFC] border border-gray-200 rounded-xl p-8">
            <h2 className="font-league text-3xl font-bold text-[#444] text-center mb-8">
              {t.cityDetail.everythingTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
              <div>
                <h3 className="font-bold text-base text-[#3cba94] mb-3 uppercase tracking-wide">
                  {t.cityDetail.includedTitle}
                </h3>
                <ul className="space-y-2 text-[#555]">
                  {t.cityDetail.includedItems.map((item) => (
                    <li key={item}>✓ {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base text-[#ed327d] mb-3 uppercase tracking-wide">
                  {t.cityDetail.notIncludedTitle}
                </h3>
                <ul className="space-y-2 text-[#555]">
                  {t.cityDetail.notIncludedItems.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-base text-[#0aa6bf] mb-3 uppercase tracking-wide">
                  {t.cityDetail.usefulTitle}
                </h3>
                <ul className="space-y-2 text-[#555]">
                  {t.cityDetail.usefulItems.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Highlights Gallery */}
          <section>
            <h2 className="font-league text-3xl font-bold text-[#444] mb-6">
              {locale === "uz"
                ? `${loc.name}${t.cityDetail.highlightsSuffix}`
                : `${loc.name} — ${t.cityDetail.highlightsSuffix}`}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {loc.highlights.map((item) => (
                <div
                  key={item.title}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="h-52 overflow-hidden bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-lg text-[#333]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#6c6c73] mt-1">
                        {item.brief}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <Link
                      href={`/booking?city=${encodeURIComponent(
                        city.name
                      )}&place=${encodeURIComponent(item.title)}`}
                      className="inline-block text-xs font-semibold text-[#0aa6bf] hover:underline"
                    >
                      {t.cityDetail.bookPlaceBtn} →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Dynamic Lokafyers in this city */}
          <CityLokafyersClient cityName={city.name} />

          {/* Other Cities strip */}
          <section className="pt-8 border-t border-gray-200">
            <h2 className="font-league text-2xl font-bold text-[#444] mb-5">
              {t.cityDetail.otherCitiesTitle}
            </h2>
            <div className="flex flex-wrap gap-3">
              {otherCities.map((other) => (
                <Link
                  key={other.slug}
                  href={`/cities/${other.slug}`}
                  className="px-4 py-2 rounded-md border border-gray-200 hover:border-[#0aa6bf] hover:text-[#0aa6bf] text-sm font-semibold transition"
                >
                  {localizeCityName(other.name, locale)}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <LokafyFooter />
    </div>
  );
}
