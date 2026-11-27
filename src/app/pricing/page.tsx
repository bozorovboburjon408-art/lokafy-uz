"use client";

import React, { useState } from "react";
import Link from "next/link";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useLanguage } from "@/context/LanguageContext";

export default function PricingPage() {
  const { t } = useLanguage();
  const [hours, setHours] = useState(3);
  const [groupSize, setGroupSize] = useState(2);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const hourlyRate = groupSize > 4 ? 19 : 16;
  const totalUsd = hourlyRate * hours;
  const totalUzs = String(totalUsd * 12850).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    " "
  );

  return (
    <div className="min-h-screen flex flex-col bg-white font-nunito text-[#444]">
      <LokafyNavbar />

      <main className="grow container mx-auto px-6 pt-32 pb-20 max-w-5xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="font-league text-4xl md:text-6xl font-bold text-[#444]">
            {t.pricing.title}
          </h1>
          <p className="text-[#6c6c73] text-lg mt-3">
            {t.pricing.subtitle}
          </p>
        </div>

        {/* Interactive Calculator */}
        <section className="bg-[#F4F9FA] border border-[#0aa6bf]/25 rounded-xl p-6 md:p-10 mb-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-[#444] mb-2">
                  {t.pricing.durationLabel}{" "}
                  <span className="text-[#0aa6bf]">
                    {hours} {t.common.hourUnit}
                  </span>
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[2, 3, 4, 5, 6].map((h) => (
                    <button
                      type="button"
                      key={h}
                      onClick={() => setHours(h)}
                      className={`py-2.5 rounded font-bold text-sm border transition cursor-pointer ${
                        hours === h
                          ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                          : "bg-white text-[#555] border-gray-300 hover:border-[#0aa6bf]"
                      }`}
                    >
                      {h} {t.common.hourUnit}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#444] mb-2">
                  {t.pricing.groupSizeLabel}{" "}
                  <span className="text-[#0aa6bf]">
                    {groupSize} {t.common.personUnit}
                  </span>
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6].map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setGroupSize(g)}
                      className={`py-2.5 rounded font-bold text-sm border transition cursor-pointer ${
                        groupSize === g
                          ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                          : "bg-white text-[#555] border-gray-300 hover:border-[#0aa6bf]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-7 text-center shadow-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6c6c73]">
                {t.pricing.estimateHeading}
              </div>
              <div className="font-league text-5xl font-extrabold text-[#0aa6bf] mt-2">
                ${totalUsd} USD
              </div>
              <div className="text-sm text-[#6c6c73] mt-1">
                ~ {totalUzs} {t.pricing.somUnit} ({hours} {t.common.hourUnit} ·{" "}
                {groupSize} {t.common.personUnit})
              </div>
              <div className="text-xs text-[#3cba94] font-semibold mt-3">
                ✓ {t.pricing.escrowNote}
              </div>
              <Link
                href="/booking"
                className="mt-6 block w-full py-3 rounded bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-bold transition"
              >
                {t.pricing.bookBtn}
              </Link>
            </div>
          </div>
        </section>

        {/* 3 Preset Tiers */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {t.pricing.tiers.map((plan) => {
            const isFeatured = "featured" in plan && Boolean(plan.featured);
            return (
              <div
                key={plan.title}
                className={`rounded-lg p-7 border flex flex-col justify-between ${
                  isFeatured
                    ? "border-[#0aa6bf] ring-1 ring-[#0aa6bf] shadow-md"
                    : "border-gray-200"
                }`}
              >
                <div>
                  {isFeatured && (
                    <span className="inline-block text-xs font-bold uppercase text-[#0aa6bf] mb-2">
                      {t.pricing.mostPopular}
                    </span>
                  )}
                  <h2 className="text-xl font-bold text-[#444]">{plan.title}</h2>
                  <div className="mt-3 mb-3">
                    <span className="font-league text-4xl font-extrabold text-[#333]">
                      {plan.price}
                    </span>
                    <span className="text-sm text-[#6c6c73]">
                      {" "}
                      {t.pricing.perGroup}
                    </span>
                  </div>
                  <p className="text-sm text-[#6c6c73] leading-relaxed">
                    {plan.desc}
                  </p>
                </div>
                <Link
                  href="/booking"
                  className={`mt-6 block text-center py-2.5 rounded font-semibold text-sm transition ${
                    isFeatured
                      ? "bg-[#ed327d] hover:bg-[#cc2a6b] text-white"
                      : "border border-[#0aa6bf] text-[#0aa6bf] hover:bg-[#0aa6bf] hover:text-white"
                  }`}
                >
                  {t.pricing.orderBtn}
                </Link>
              </div>
            );
          })}
        </section>

        {/* FAQ Accordion */}
        <section className="max-w-3xl mx-auto">
          <h2 className="font-league text-3xl font-bold text-[#444] text-center mb-8">
            {t.pricing.faqTitle}
          </h2>
          <div className="space-y-3">
            {t.pricing.faqs.map((item, idx) => (
              <div
                key={item.q}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full text-left px-5 py-4 font-bold text-[#333] flex items-center justify-between bg-white hover:bg-gray-50 cursor-pointer"
                >
                  <span>{item.q}</span>
                  <span className="text-[#0aa6bf] text-lg">
                    {openFaq === idx ? "−" : "+"}
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-sm text-[#6c6c73] leading-relaxed bg-white">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <LokafyFooter />
    </div>
  );
}
