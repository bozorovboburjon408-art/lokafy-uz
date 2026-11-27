"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityName, localizePhotoReview } from "@/lib/i18n";
import {
  formatUzDate,
  PHOTO_REVIEWS,
  PhotoReviewItem,
  UZ_CITIES,
} from "@/types/lokafy";

interface DbReviewRow {
  id: string;
  rating: number;
  comment: string;
  guest: { fullName: string };
  booking: { city: string; startDate: string };
  hostProfile: { user: { fullName: string; avatarUrl: string | null } };
}

export default function ReviewsPage() {
  const { locale, t } = useLanguage();
  const [cityFilter, setCityFilter] = useState<string>("ALL");
  const [dbReviews, setDbReviews] = useState<PhotoReviewItem[]>([]);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => {
        const rows: DbReviewRow[] = d.reviews || [];
        const mapped: PhotoReviewItem[] = rows.map((row) => ({
          id: row.id,
          city: row.booking.city,
          date: formatUzDate(row.booking.startDate),
          quoteTitle: `"${row.hostProfile.user.fullName}"`,
          body: row.comment,
          author: row.guest.fullName,
          lokafyerName: row.hostProfile.user.fullName,
          rating: row.rating,
          image:
            row.hostProfile.user.avatarUrl || "/images/loca/sam-registan.webp",
        }));
        setDbReviews(mapped);
      })
      .catch(() => {});
  }, []);

  const allRawReviews = [...dbReviews, ...PHOTO_REVIEWS];
  const filteredRaw =
    cityFilter === "ALL"
      ? allRawReviews
      : allRawReviews.filter((r) => r.city === cityFilter);

  const countByCity = (c: string) =>
    allRawReviews.filter((r) => r.city === c).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB] font-nunito text-[#444]">
      <LokafyNavbar />

      <main className="grow container mx-auto px-6 pt-32 pb-20 max-w-6xl">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h1 className="font-league text-4xl md:text-6xl font-bold text-[#4F4F4F]">
            {t.reviewsPage.title}
          </h1>
          <p className="text-[#6c6c73] text-lg mt-3">{t.reviewsPage.subtitle}</p>
        </div>

        {/* City filter bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          <button
            type="button"
            onClick={() => setCityFilter("ALL")}
            className={`px-4 py-1.5 rounded text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              cityFilter === "ALL"
                ? "bg-[#0aa6bf] text-white"
                : "bg-white border border-gray-200 text-[#555] hover:border-gray-300"
            }`}
          >
            {t.reviewsPage.allTab} ({allRawReviews.length})
          </button>

          {UZ_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setCityFilter(city)}
              className={`px-4 py-1.5 rounded text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                cityFilter === city
                  ? "bg-[#0aa6bf] text-white"
                  : "bg-white border border-gray-200 text-[#555] hover:border-gray-300"
              }`}
            >
              {localizeCityName(city, locale)} ({countByCity(city)})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredRaw.map((rawRev) => {
            const rev = rawRev.id.startsWith("rev-")
              ? localizePhotoReview(rawRev, locale)
              : { ...rawRev, city: localizeCityName(rawRev.city, locale) };

            return (
              <div
                key={rev.id}
                className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200/80 flex flex-col"
              >
                <div className="relative aspect-[5/3] bg-gray-900 overflow-hidden">
                  <img
                    src={rev.image}
                    alt={rev.city}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-sm rounded-full px-3 py-1">
                    <span className="text-xs font-semibold text-white">
                      {rev.city}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 bg-white/90 rounded-xl px-3 py-1 text-xs font-medium text-black">
                    {rev.date}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <h2 className="text-[#098497] font-bold text-xl font-league leading-tight mb-3">
                    {rev.quoteTitle}
                  </h2>
                  <p className="text-gray-700 text-sm leading-relaxed mb-4">
                    {rev.body}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
                    <div>
                      <div className="text-sm font-bold text-[#333]">
                        {rev.author}
                      </div>
                      <div className="text-xs text-[#6c6c73]">
                        {t.reviewsPage.lokafyerPrefix} {rev.lokafyerName}
                      </div>
                    </div>
                    <div className="text-[#fcc90f] text-sm">
                      {"★".repeat(rev.rating)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-14">
          <Link
            href="/booking"
            className="inline-block bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-bold px-8 py-3.5 rounded shadow transition"
          >
            {t.reviewsPage.ctaBtn}
          </Link>
        </div>
      </main>

      <LokafyFooter />
    </div>
  );
}
