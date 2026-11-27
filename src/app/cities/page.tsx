"use client";

import React from "react";
import Link from "next/link";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityContent, localizeRegionName } from "@/lib/i18n";
import { CITY_CATALOG } from "@/types/lokafy";

export default function AllCitiesPage() {
  const { locale, t } = useLanguage();
  const regions = Array.from(new Set(CITY_CATALOG.map((c) => c.region)));

  return (
    <div className="min-h-screen flex flex-col bg-white font-nunito text-[#444]">
      <LokafyNavbar />

      <main className="grow container mx-auto px-6 pt-32 pb-20">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h1 className="font-league text-4xl md:text-6xl font-bold text-[#444]">
            {t.citiesPage.title}
          </h1>
          <p className="text-[#6c6c73] text-lg mt-3">{t.citiesPage.subtitle}</p>
        </div>

        <div className="space-y-14">
          {regions.map((region) => {
            const citiesInRegion = CITY_CATALOG.filter(
              (c) => c.region === region
            );
            return (
              <section key={region}>
                <h2 className="font-league text-2xl md:text-3xl font-bold text-[#0aa6bf] border-b border-gray-200 pb-3 mb-6">
                  {localizeRegionName(region, locale)}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {citiesInRegion.map((city) => {
                    const loc = localizeCityContent(city, locale);
                    return (
                      <Link
                        key={city.slug}
                        href={`/cities/${city.slug}`}
                        className="relative overflow-hidden rounded-lg shadow-lg group block h-72"
                      >
                        <img
                          src={city.coverImage}
                          alt={loc.name}
                          className="h-72 w-full object-cover object-center transform transition-transform duration-300 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-[hsla(0,0%,0%,0.38)] flex flex-col justify-end p-6">
                          <h3
                            className="text-2xl font-bold text-white font-league"
                            style={{ textShadow: "0 1px 3px rgba(0,0,0,0.75)" }}
                          >
                            {loc.name}
                          </h3>
                          <p className="text-sm text-white/95 mt-1 line-clamp-2">
                            {loc.shortDesc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-16 bg-[#F4F9FA] border border-[#0aa6bf]/20 rounded-lg p-8 text-center max-w-3xl mx-auto">
          <h3 className="font-league text-2xl font-bold text-[#444]">
            {t.citiesPage.otherTitle}
          </h3>
          <p className="text-sm text-[#6c6c73] mt-2">
            {t.citiesPage.otherBody}
          </p>
          <Link
            href="/booking"
            className="inline-block mt-5 bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-semibold px-6 py-2.5 rounded transition"
          >
            {t.citiesPage.otherBtn}
          </Link>
        </div>
      </main>

      <LokafyFooter />
    </div>
  );
}
