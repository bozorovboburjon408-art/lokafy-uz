"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityName } from "@/lib/i18n";
import { HostProfileItem } from "@/types/lokafy";

export default function CityLokafyersClient({ cityName }: { cityName: string }) {
  const { locale, t } = useLanguage();
  const [hosts, setHosts] = useState<HostProfileItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const cityDisplay = localizeCityName(cityName, locale);

  useEffect(() => {
    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        const allHosts: HostProfileItem[] = d.hosts || [];
        setHosts(allHosts.filter((h) => h.city === cityName));
      })
      .finally(() => setLoaded(true));
  }, [cityName]);

  return (
    <section className="py-12 border-t border-gray-200">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-league text-3xl md:text-4xl font-bold text-[#444]">
            {locale === "uz"
              ? `${cityDisplay}${t.cityDetail.lokafyersSuffix}`
              : `${cityDisplay} ${t.cityDetail.lokafyersSuffix}`}
          </h2>
          <p className="text-[#6c6c73] mt-1">{t.cityDetail.lokafyersSub}</p>
        </div>
        <Link
          href={`/booking?city=${encodeURIComponent(cityName)}`}
          className="bg-[#0aa6bf] hover:bg-[#098497] text-white text-sm font-semibold px-5 py-2.5 rounded transition self-start md:self-auto"
        >
          {t.cityDetail.broadcastBtn}
        </Link>
      </div>

      {!loaded ? (
        <div className="text-sm text-gray-400 py-8">{t.common.loading}</div>
      ) : hosts.length === 0 ? (
        <div className="bg-[#F8FAFC] border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-sm text-[#6c6c73]">{t.cityDetail.emptyCityHosts}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hosts.map((host) => {
            return (
              <div
                key={host.id}
                className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-60 overflow-hidden bg-gray-100">
                    <img
                      src={
                        host.user.avatarUrl || "/images/loca/hosts/host-aziza.webp"
                      }
                      alt={host.user.fullName}
                      className="w-full h-full object-cover object-[center_20%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div
                      className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-white min-w-0"
                      style={{ textShadow: "0 1px 3px rgba(0,0,0,0.85)" }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-bold text-sm truncate">
                          <span>{host.user.fullName}</span>
                          <span
                            className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#3cba94] text-white text-[9px] shrink-0 font-bold"
                            title={t.common.verified}
                          >
                            ✓
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap bg-white/95 text-[#333] text-xs font-bold px-2 py-0.5 rounded shadow-sm">
                        <span className="text-[#fcc90f] mr-0.5">★</span>
                        {host.ratingAvg.toFixed(1)} ({host.reviewsCount})
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-sm font-bold text-[#333] mb-1">
                      {host.tagline}
                    </p>
                    <p className="text-xs font-semibold text-[#0aa6bf] mb-2">
                      {t.common.languagesLabel}:{" "}
                      {host.languages.map((l) => l.langName).join(" · ")}
                    </p>
                    <p className="text-xs text-[#6c6c73] line-clamp-3">
                      {host.bio}
                    </p>
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-[#FAFBFD] border-t border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-[#333]">
                    ${host.hourlyRateUsd}{" "}
                    <span className="text-xs font-normal text-[#6c6c73]">
                      {t.common.perHour}
                    </span>
                  </span>
                  <Link
                    href={`/booking?city=${encodeURIComponent(
                      cityName
                    )}&host=${encodeURIComponent(host.userId)}`}
                    className="bg-[#ed327d] hover:bg-[#cc2a6b] text-white text-xs font-semibold px-4 py-2 rounded transition"
                  >
                    {t.common.choose}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
