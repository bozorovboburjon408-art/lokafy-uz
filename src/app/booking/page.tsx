"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategoryName, localizeCityName } from "@/lib/i18n";
import {
  CategoryItem,
  formatUzDate,
  HostProfileItem,
  SUPPORTED_LANGUAGES,
  UZ_CITIES,
} from "@/types/lokafy";

function BookingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setUserSession, logout, notifyToast } = useAuth();
  const { locale, t } = useLanguage();

  const paramCity = searchParams.get("city");
  const paramHostUserId = searchParams.get("host");
  const paramPlace = searchParams.get("place");

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [hosts, setHosts] = useState<HostProfileItem[]>([]);

  const [mode, setMode] = useState<"BROADCAST" | "DIRECT">(
    paramHostUserId ? "DIRECT" : "BROADCAST"
  );
  const [city, setCity] = useState<string>(
    paramCity && UZ_CITIES.includes(paramCity as (typeof UZ_CITIES)[number])
      ? paramCity
      : "Samarqand"
  );
  const [selectedHostUserId, setSelectedHostUserId] = useState<string>(
    paramHostUserId || ""
  );
  const [startDate, setStartDate] = useState("2026-11-30");
  const [startTime, setStartTime] = useState("10:00");
  const [durationHours, setDurationHours] = useState(3);
  const [groupSize, setGroupSize] = useState(2);
  const [languageCode, setLanguageCode] = useState("en");
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [notes, setNotes] = useState(paramPlace ? `${paramPlace}. ` : "");

  const [guestFirstName, setGuestFirstName] = useState("");
  const [guestLastName, setGuestLastName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [emailExistsPrompt, setEmailExistsPrompt] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const cats: CategoryItem[] = d.categories || [];
        const allHosts: HostProfileItem[] = d.hosts || [];
        setCategories(cats);
        setHosts(allHosts);
        if (cats.length) {
          setSelectedCats(cats.slice(0, 2).map((c) => c.id));
        }
        if (paramHostUserId) {
          const found = allHosts.find((h) => h.userId === paramHostUserId);
          if (found) {
            setCity(found.city);
            setMode("DIRECT");
            setSelectedHostUserId(found.userId);
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [paramHostUserId]);

  const cityHosts = hosts.filter((h) => h.city === city);
  const chosenHost =
    hosts.find((h) => h.userId === selectedHostUserId) || null;

  const hourlyBase =
    mode === "DIRECT" && chosenHost ? chosenHost.hourlyRateUsd : 16;
  const effectiveRate = groupSize > 4 ? hourlyBase + 3 : hourlyBase;
  const totalUsd = effectiveRate * durationHours;

  const toggleCat = (id: string) => {
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const isHostLoggedIn = user?.role === "HOST";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setEmailExistsPrompt(false);

    if (isHostLoggedIn) {
      setErrorMsg(t.booking.hostRoleWarning);
      return;
    }

    if (mode === "DIRECT" && !selectedHostUserId) {
      setErrorMsg(t.booking.errSelectHost);
      return;
    }

    setSubmitting(true);
    try {
      let activeGuestId = user?.id;

      if (!activeGuestId) {
        if (!guestFirstName.trim() || !guestEmail.trim()) {
          setErrorMsg(t.booking.errRequiredGuest);
          setSubmitting(false);
          return;
        }
        const regRes = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: "GUEST",
            firstName: guestFirstName.trim(),
            lastName: guestLastName.trim() || "Guest",
            email: guestEmail.trim(),
            password: `lokafy_${Date.now()}`,
          }),
        });

        if (regRes.ok) {
          const regData = await regRes.json();
          setUserSession(regData.user);
          activeGuestId = regData.user.id;
        } else {
          const regErr = await regRes.json().catch(() => ({}));
          if (regRes.status === 409) {
            setEmailExistsPrompt(true);
          }
          setErrorMsg(regErr.error || t.booking.errAccountExists);
          setSubmitting(false);
          return;
        }
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId: activeGuestId,
          type: mode,
          hostUserId: mode === "DIRECT" ? selectedHostUserId : null,
          city,
          startDate,
          startTime,
          durationHours,
          groupSize,
          languageCode,
          categoryIds: selectedCats,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t.register.errGeneric);
        setSubmitting(false);
        return;
      }

      if (mode === "BROADCAST") {
        notifyToast(
          t.booking.toastTitleBroadcast,
          `${data.notifiedHostsCount} ${t.booking.toastBroadcastBody}`,
          "success"
        );
      } else {
        notifyToast(
          t.booking.toastTitleDirect,
          t.booking.toastDirectBody,
          "success"
        );
      }

      router.push("/dashboard");
    } catch {
      setErrorMsg(t.login.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-28 pb-20 font-nunito">
      <div className="text-center mb-10">
        <h1 className="font-league text-3xl md:text-5xl font-bold text-[#444]">
          {t.booking.title}
        </h1>
        <p className="text-[#6c6c73] text-base md:text-lg mt-2">
          {t.booking.subtitle}
        </p>
      </div>

      {isHostLoggedIn && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-amber-900">
            <strong>{user.fullName}:</strong> {t.booking.hostRoleWarning}
          </p>
          <button
            type="button"
            onClick={() => {
              logout();
              notifyToast(
                t.nav.mobileSignOut,
                t.booking.signOutToOrder,
                "info"
              );
            }}
            className="bg-[#0aa6bf] hover:bg-[#098497] text-white text-xs font-bold px-4 py-2 rounded shrink-0 cursor-pointer"
          >
            {t.booking.signOutToOrder}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-gray-200 rounded-lg p-6 md:p-8 space-y-6 shadow-sm"
        >
          {errorMsg && (
            <div className="text-sm text-[#ce0909] bg-red-50 border border-red-200 rounded px-4 py-3 space-y-1.5">
              <p>{errorMsg}</p>
              {emailExistsPrompt && (
                <Link
                  href="/auth/login"
                  className="inline-block font-bold text-[#0aa6bf] underline"
                >
                  {t.booking.goToLogin} →
                </Link>
              )}
            </div>
          )}

          {/* Step 1: Matching Mode (Variant 1 vs Variant 2) */}
          <div>
            <label className="block text-sm font-bold uppercase tracking-wide text-[#555] mb-3">
              {t.booking.variantLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode("BROADCAST")}
                className={`text-left p-4 rounded-md border transition cursor-pointer ${
                  mode === "BROADCAST"
                    ? "border-[#0aa6bf] bg-[#0aa6bf]/5 ring-1 ring-[#0aa6bf]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#0aa6bf] mb-1">
                  {t.booking.broadcastBadge}
                </div>
                <div className="font-bold text-sm text-[#333]">
                  {t.booking.broadcastTitle}
                </div>
                <p className="text-xs text-[#6c6c73] mt-1 leading-relaxed">
                  {t.booking.broadcastDesc}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("DIRECT")}
                className={`text-left p-4 rounded-md border transition cursor-pointer ${
                  mode === "DIRECT"
                    ? "border-[#0aa6bf] bg-[#0aa6bf]/5 ring-1 ring-[#0aa6bf]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#ed327d] mb-1">
                  {t.booking.directBadge}
                </div>
                <div className="font-bold text-sm text-[#333]">
                  {t.booking.directTitle}
                </div>
                <p className="text-xs text-[#6c6c73] mt-1 leading-relaxed">
                  {t.booking.directDesc}
                </p>
              </button>
            </div>
          </div>

          {/* Step 2: City & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.booking.cityLabel} *
              </label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setSelectedHostUserId("");
                }}
                className="w-full h-[42px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
              >
                {UZ_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {localizeCityName(c, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.booking.languageLabel} *
              </label>
              <select
                value={languageCode}
                onChange={(e) => setLanguageCode(e.target.value)}
                className="w-full h-[42px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Direct Host Picker */}
          {mode === "DIRECT" && (
            <div>
              <label className="block text-sm font-semibold text-[#444] mb-2">
                {t.booking.selectHostLabel} ({localizeCityName(city, locale)}) *
              </label>
              {cityHosts.length === 0 ? (
                <div className="text-xs text-[#6c6c73] bg-gray-50 p-4 rounded border border-gray-200">
                  {t.booking.noHostsInCity}{" "}
                  <button
                    type="button"
                    onClick={() => setMode("BROADCAST")}
                    className="text-[#0aa6bf] underline font-semibold cursor-pointer"
                  >
                    {t.booking.useBroadcastBtn}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {cityHosts.map((h) => {
                    const selected = selectedHostUserId === h.userId;
                    return (
                      <button
                        type="button"
                        key={h.id}
                        onClick={() => setSelectedHostUserId(h.userId)}
                        className={`flex items-center gap-3 p-3 rounded-md border text-left transition cursor-pointer ${
                          selected
                            ? "border-[#ed327d] bg-[#ed327d]/5 ring-1 ring-[#ed327d]"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <img
                          src={
                            h.user.avatarUrl || "/images/loca/hosts/host-aziza.webp"
                          }
                          alt={h.user.fullName}
                          className="w-12 h-12 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-[#333] truncate">
                            {h.user.fullName}
                          </div>
                          <div className="text-xs text-[#6c6c73] truncate">
                            ★ {h.ratingAvg.toFixed(1)} · ${h.hourlyRateUsd}
                            {t.common.perHour}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Date, Time, Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-[#444] mb-1 whitespace-nowrap">
                {t.booking.dateLabel} *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-[42px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1 whitespace-nowrap">
                {t.booking.timeLabel} *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-[42px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1 whitespace-nowrap">
                {t.booking.durationLabel}
              </label>
              <select
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full h-[42px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
              >
                {[2, 3, 4, 5, 6].map((h) => (
                  <option key={h} value={h}>
                    {h} {t.common.hourUnit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1.5">
              {t.booking.groupLabel}
            </label>
            <div className="grid grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setGroupSize(n)}
                  className={`h-[40px] rounded border text-sm font-semibold transition cursor-pointer ${
                    groupSize === n
                      ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                      : "bg-white text-[#555] border-gray-300 hover:border-[#0aa6bf]"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#444] mb-2">
              {t.booking.categoriesLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const active = selectedCats.includes(cat.id);
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => toggleCat(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                        : "bg-white text-[#555] border-gray-300 hover:border-[#0aa6bf]"
                    }`}
                  >
                    {localizeCategoryName(cat, locale)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1">
              {t.booking.notesLabel}
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.booking.notesPlaceholder}
              className="w-full p-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
            />
          </div>

          {!user && (
            <div className="pt-4 border-t border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#444]">
                  {t.booking.travelerHeading}
                </h3>
                <Link
                  href="/auth/login"
                  className="text-xs font-semibold text-[#0aa6bf] hover:underline"
                >
                  {t.register.alreadyHave} {t.register.signInLink}
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder={`${t.booking.firstName} *`}
                  value={guestFirstName}
                  onChange={(e) => setGuestFirstName(e.target.value)}
                  className="h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
                />
                <input
                  type="text"
                  placeholder={t.booking.lastName}
                  value={guestLastName}
                  onChange={(e) => setGuestLastName(e.target.value)}
                  className="h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
                />
                <input
                  type="email"
                  required
                  placeholder={`${t.booking.email} *`}
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || isHostLoggedIn}
            className="w-full py-3 px-6 rounded bg-[#ed327d] hover:bg-[#cc2a6b] disabled:opacity-50 text-white font-bold text-base transition cursor-pointer"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}
          >
            {submitting
              ? t.booking.submitting
              : mode === "BROADCAST"
              ? t.booking.submitBroadcast
              : t.booking.submitDirect}
          </button>
        </form>

        {/* Right Summary Card */}
        <aside className="lg:col-span-4 bg-[#F8FAFC] border border-gray-200 rounded-lg p-6 space-y-4 sticky top-24">
          <h3 className="font-league text-2xl font-bold text-[#444]">
            {t.booking.summaryTitle}
          </h3>

          <div className="space-y-2.5 text-sm text-[#555] border-b border-gray-200 pb-4">
            <div className="flex justify-between gap-2">
              <span className="text-[#6c6c73]">{t.booking.summaryCity}</span>
              <span className="font-bold text-right">
                {localizeCityName(city, locale)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6c6c73]">{t.booking.summaryMethod}</span>
              <span className="font-semibold text-right">
                {mode === "BROADCAST"
                  ? t.booking.summaryBroadcastVal
                  : chosenHost?.user.fullName || t.booking.summaryDirectVal}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6c6c73]">{t.booking.summaryDate}</span>
              <span className="font-semibold text-right">
                {formatUzDate(startDate)}, {startTime}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6c6c73]">
                {t.booking.summaryDuration}
              </span>
              <span className="font-semibold text-right">
                {durationHours} {t.common.hourUnit}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6c6c73]">{t.booking.summaryGroup}</span>
              <span className="font-semibold text-right">
                {groupSize} {t.common.personUnit}
              </span>
            </div>
          </div>

          <div className="flex items-baseline justify-between gap-3 pt-1">
            <span className="text-base font-bold text-[#444] whitespace-nowrap">
              {t.booking.summaryTotal}
            </span>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-[#0aa6bf]">
                ${totalUsd} USD
              </div>
              <div className="text-xs text-[#6c6c73]">{t.pricing.perGroup}</div>
            </div>
          </div>

          <div className="text-xs text-[#6c6c73] leading-relaxed bg-white p-3.5 rounded border border-gray-200 space-y-1.5">
            <p className="font-semibold text-[#444]">✓ Escrow</p>
            <p>{t.booking.summaryEscrow}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <LokafyNavbar />
      <main className="grow">
        <Suspense
          fallback={
            <div className="mt-40 text-center text-sm text-gray-400">...</div>
          }
        >
          <BookingPageContent />
        </Suspense>
      </main>
      <LokafyFooter />
    </div>
  );
}
