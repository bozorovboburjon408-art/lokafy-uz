"use client";

import React from "react";
import Link from "next/link";
import LokafyLogo from "./LokafyLogo";
import { CITY_CATALOG } from "@/types/lokafy";
import { useLanguage } from "@/context/LanguageContext";
import { LOCALE_OPTIONS, localizeCityName } from "@/lib/i18n";

export default function LokafyFooter() {
  const { locale, setLocale, t } = useLanguage();

  return (
    <footer className="font-nunito bg-[#F4F6F9] text-[#555] border-t border-gray-200 mt-auto">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-3">
            <LokafyLogo className="h-9" />
            <p className="text-sm text-[#6c6c73] max-w-sm leading-relaxed">
              {t.footer.tagline}
            </p>
          </div>

          {/* Cities */}
          <div className="flex flex-col space-y-2 text-sm">
            <h3 className="mb-1 font-semibold uppercase text-xs tracking-wider text-neutral-600">
              {t.footer.citiesHeading}
            </h3>
            {CITY_CATALOG.map((c) => (
              <Link
                key={c.slug}
                href={`/cities/${c.slug}`}
                className="hover:text-[#0aa6bf] transition-colors"
              >
                {localizeCityName(c.name, locale)}
              </Link>
            ))}
          </div>

          {/* Company & Join Us */}
          <div className="flex flex-col space-y-2 text-sm">
            <h3 className="mb-1 font-semibold uppercase text-xs tracking-wider text-neutral-600">
              {t.footer.companyHeading}
            </h3>
            <Link
              href="/auth/register?role=HOST"
              className="hover:text-[#0aa6bf] transition-colors font-semibold"
            >
              {t.footer.becomeLokafyer}
            </Link>
            <Link
              href="/pricing"
              className="hover:text-[#0aa6bf] transition-colors"
            >
              {t.footer.pricing}
            </Link>
            <Link
              href="/reviews"
              className="hover:text-[#0aa6bf] transition-colors"
            >
              {t.footer.reviews}
            </Link>
            <Link
              href="/#how-it-works"
              className="hover:text-[#0aa6bf] transition-colors"
            >
              {t.footer.howItWorks}
            </Link>
          </div>

          {/* We Accept (Balanced 2x2 Grid — zero orphan wrapping) */}
          <div className="flex flex-col shrink-0">
            <h3 className="mb-3 font-semibold uppercase text-xs tracking-wider text-neutral-600">
              {t.footer.weAcceptHeading}
            </h3>
            <div className="grid grid-cols-2 gap-2 max-w-[190px]">
              <div className="flex items-center justify-center rounded-md h-8 bg-[#1a1f71] text-white text-[11px] font-bold tracking-wider">
                VISA
              </div>
              <div className="flex items-center justify-center rounded-md h-8 bg-[#1a1a2e] text-white text-[11px] font-bold">
                Mastercard
              </div>
              <div className="flex items-center justify-center rounded-md h-8 bg-[#00cccc] text-white text-[11px] font-bold">
                Payme
              </div>
              <div className="flex items-center justify-center rounded-md h-8 bg-[#0077ff] text-white text-[11px] font-bold">
                CLICK
              </div>
            </div>
            <p className="text-xs text-neutral-500 mt-2.5 italic">
              {t.footer.escrowNote}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-[#E5E9EF] py-4">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-[#555]">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-1">
            <span>©</span>
            <Link href="/" className="font-semibold hover:text-[#0aa6bf]">
              Lokafy.uz
            </Link>
            <span>2026</span>
            <span className="mx-1 opacity-40">·</span>
            <Link href="/pricing" className="hover:text-[#0aa6bf]">
              {t.footer.pricing}
            </Link>
            <span className="mx-1 opacity-40">·</span>
            <Link href="/cities" className="hover:text-[#0aa6bf]">
              {t.footer.allCities}
            </Link>
            <span className="mx-1 opacity-40">·</span>
            <Link href="/reviews" className="hover:text-[#0aa6bf]">
              {t.footer.reviews}
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs text-neutral-600">
              {CITY_CATALOG.slice(0, 5)
                .map((c) => localizeCityName(c.name, locale))
                .join(" · ")}
            </span>
            <div className="inline-flex items-center gap-1 border border-gray-300 bg-white rounded-md p-0.5">
              {LOCALE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`px-2 py-0.5 rounded text-xs font-bold transition cursor-pointer ${
                    locale === opt.code
                      ? "bg-[#0aa6bf] text-white"
                      : "text-[#555] hover:text-[#0aa6bf]"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
