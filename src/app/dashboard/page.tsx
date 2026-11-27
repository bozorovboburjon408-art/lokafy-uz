"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCategoryName, localizeCityName } from "@/lib/i18n";
import { BookingItem, formatUzDate } from "@/types/lokafy";

const STATUS_CLASSES: Record<BookingItem["status"], string> = {
  OPEN: "bg-amber-50 text-amber-700 border-amber-200",
  PENDING_HOST: "bg-sky-50 text-sky-700 border-sky-200",
  ASSIGNED: "bg-purple-50 text-purple-700 border-purple-200",
  CONFIRMED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  COMPLETED: "bg-gray-100 text-gray-700 border-gray-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, ready, notifyToast } = useAuth();
  const { locale, t } = useLanguage();
  const userId = user?.id ?? null;

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [broadcasts, setBroadcasts] = useState<BookingItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tabOverride, setTabOverride] = useState<
    "OPEN_FEED" | "MY_TOURS" | null
  >(null);

  const [msgText, setMsgText] = useState("");
  const [payMethod, setPayMethod] = useState("PAYME");
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [busy, setBusy] = useState(false);

  const tab = tabOverride ?? (user?.role === "HOST" ? "OPEN_FEED" : "MY_TOURS");

  const loadData = useCallback(async () => {
    if (!userId) return;
    const res = await fetch(`/api/bookings?userId=${userId}`);
    if (!res.ok) return;
    const data = await res.json();
    setBookings(data.bookings || []);
    setBroadcasts(data.availableBroadcasts || []);
  }, [userId]);

  useEffect(() => {
    if (ready && !userId) {
      router.push("/auth/login");
    }
  }, [ready, userId, router]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch(`/api/bookings?userId=${userId}`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        setBookings(data.bookings || []);
        setBroadcasts(data.availableBroadcasts || []);
      } catch {
        // ignore transient error
      }
    }

    void poll();
    const timer = setInterval(() => {
      void poll();
    }, 3500);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [userId]);

  if (!ready || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <LokafyNavbar />
        <div className="grow flex items-center justify-center text-sm text-gray-400">
          {t.common.loading}
        </div>
      </div>
    );
  }

  const activeBooking =
    bookings.find((b) => b.id === selectedId) || bookings[0] || null;

  const handleAcceptBroadcastOrDirect = async (
    bookingId: string,
    action: "ACCEPT" | "DECLINE" = "ACCEPT"
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostUserId: user.id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        notifyToast(
          t.register.errGeneric,
          data.error || t.register.errGeneric,
          "error"
        );
      } else if (action === "ACCEPT") {
        notifyToast(
          t.dashboard.acceptedToastTitle,
          t.dashboard.acceptedToastBody,
          "success"
        );
        setSelectedId(bookingId);
        setTabOverride("MY_TOURS");
      } else {
        notifyToast(
          t.dashboard.rejectedToastTitle,
          t.dashboard.rejectedToastBody,
          "info"
        );
      }
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handlePayEscrow = async (bookingId: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod: payMethod, guestId: user.id }),
      });
      if (res.ok) {
        notifyToast(
          t.dashboard.paidToastTitle,
          t.dashboard.paidToastBody,
          "success"
        );
        await loadData();
      } else {
        const err = await res.json().catch(() => ({}));
        notifyToast(
          t.register.errGeneric,
          err.error || t.register.errGeneric,
          "error"
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleComplete = async (bookingId: string) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment: reviewComment,
          guestId: user.id,
        }),
      });
      if (res.ok) {
        setReviewComment("");
        notifyToast(
          t.dashboard.completedToastTitle,
          t.dashboard.completedToastBody,
          "success"
        );
        await loadData();
      } else {
        const err = await res.json().catch(() => ({}));
        notifyToast(
          t.register.errGeneric,
          err.error || t.register.errGeneric,
          "error"
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking || !msgText.trim()) return;
    const content = msgText;
    setMsgText("");
    await fetch(`/api/bookings/${activeBooking.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senderId: user.id, content }),
    });
    await loadData();
  };

  const hostCityDisplay = user.hostProfile?.city
    ? localizeCityName(user.hostProfile.city, locale)
    : t.common.uzbekistan;

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB] font-nunito">
      <LokafyNavbar />

      <main className="grow container mx-auto px-4 md:px-8 pt-28 pb-16 max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-gray-200">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0aa6bf]">
              {user.role === "HOST"
                ? `${t.dashboard.hostTitle} · ${hostCityDisplay}`
                : t.dashboard.guestTitle}
            </p>
            <h1 className="font-league text-3xl md:text-4xl font-bold text-[#444] mt-1">
              {user.fullName}
            </h1>
            <p className="text-xs text-[#6c6c73] mt-0.5">
              {user.role === "HOST" ? t.dashboard.hostSub : t.dashboard.guestSub}
            </p>
          </div>

          {user.role === "GUEST" ? (
            <Link
              href="/booking"
              className="inline-block bg-[#ed327d] hover:bg-[#cc2a6b] text-white font-semibold text-sm px-5 py-2.5 rounded transition self-start sm:self-auto"
            >
              + {t.dashboard.newBookingBtn}
            </Link>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTabOverride("OPEN_FEED")}
                className={`px-4 py-2 rounded text-sm font-semibold transition cursor-pointer ${
                  tab === "OPEN_FEED"
                    ? "bg-[#0aa6bf] text-white"
                    : "bg-white text-[#555] border border-gray-200 hover:border-gray-300"
                }`}
              >
                {t.dashboard.tabOpenFeed} ({broadcasts.length})
              </button>
              <button
                type="button"
                onClick={() => setTabOverride("MY_TOURS")}
                className={`px-4 py-2 rounded text-sm font-semibold transition cursor-pointer ${
                  tab === "MY_TOURS"
                    ? "bg-[#0aa6bf] text-white"
                    : "bg-white text-[#555] border border-gray-200 hover:border-gray-300"
                }`}
              >
                {t.dashboard.tabMyTours} ({bookings.length})
              </button>
            </div>
          )}
        </div>

        {/* HOST OPEN BROADCAST REQUESTS VIEW */}
        {user.role === "HOST" && tab === "OPEN_FEED" ? (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#444]">
                {t.dashboard.tabOpenFeed} ({hostCityDisplay})
              </h2>
              <span className="text-xs text-[#6c6c73]">
                {t.dashboard.broadcastBadge}
              </span>
            </div>

            {broadcasts.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                <p className="text-base font-semibold text-[#555]">
                  {t.dashboard.feedEmptyTitle}
                </p>
                <p className="text-sm text-[#6c6c73] mt-1">
                  {t.dashboard.feedEmptyBody}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {broadcasts.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3">
                        <div>
                          <span className="text-xs font-bold uppercase text-[#0aa6bf]">
                            {localizeCityName(b.city, locale)} ·{" "}
                            {t.dashboard.broadcastBadge}
                          </span>
                          <h3 className="text-lg font-bold text-[#333]">
                            {b.guest.fullName}{" "}
                            {b.guest.country && (
                              <span className="text-sm font-normal text-[#6c6c73]">
                                ({b.guest.country})
                              </span>
                            )}
                          </h3>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-extrabold text-[#3cba94]">
                            ${b.hostPayoutUsd}
                          </div>
                          <div className="text-[11px] text-[#6c6c73]">
                            {t.dashboard.netPayout}
                          </div>
                        </div>
                      </div>

                      <div className="text-sm text-[#555] space-y-1">
                        <p>
                          <strong>{t.booking.summaryDate}</strong>{" "}
                          {formatUzDate(b.startDate)}, {b.startTime} (
                          {b.durationHours} {t.common.hourUnit})
                        </p>
                        <p>
                          <strong>{t.booking.summaryGroup}</strong> {b.groupSize}{" "}
                          {t.common.personUnit} ·{" "}
                          <strong>{t.common.languagesLabel}:</strong>{" "}
                          {b.languageCode.toUpperCase()}
                        </p>
                      </div>

                      {b.categories.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {b.categories.map((c) => (
                            <span
                              key={c.category.id}
                              className="text-xs bg-gray-100 text-[#555] px-2.5 py-0.5 rounded"
                            >
                              {localizeCategoryName(c.category, locale)}
                            </span>
                          ))}
                        </div>
                      )}

                      {b.notes && (
                        <p className="mt-3 text-sm text-[#6c6c73] italic bg-gray-50 p-3 rounded border border-gray-100">
                          “{b.notes}”
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-gray-400">
                        {t.dashboard.totalLabel} ${b.totalPriceUsd}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleAcceptBroadcastOrDirect(b.id, "ACCEPT")
                        }
                        className="bg-[#ed327d] hover:bg-[#cc2a6b] disabled:opacity-50 text-white text-sm font-semibold px-5 py-2 rounded transition cursor-pointer"
                      >
                        {t.dashboard.acceptBroadcastBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* MY TOURS & CHAT WORKSPACE */
          <div className="mt-8">
            {bookings.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-lg p-12 text-center space-y-3">
                <p className="text-base font-semibold text-[#555]">
                  {t.dashboard.toursEmptyTitle}
                </p>
                <p className="text-sm text-[#6c6c73]">
                  {t.dashboard.toursEmptyBody}
                </p>
                {user.role === "GUEST" && (
                  <Link
                    href="/booking"
                    className="inline-block bg-[#0aa6bf] hover:bg-[#098497] text-white text-sm font-semibold px-5 py-2.5 rounded"
                  >
                    {t.dashboard.newBookingBtn}
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {bookings.map((b) => {
                    const active = activeBooking?.id === b.id;
                    const badgeClass = STATUS_CLASSES[b.status];
                    const badgeLabel = t.dashboard.status[b.status];
                    return (
                      <button
                        type="button"
                        key={b.id}
                        onClick={() => setSelectedId(b.id)}
                        className={`w-full text-left bg-white rounded-lg p-4 border transition cursor-pointer ${
                          active
                            ? "border-[#0aa6bf] ring-1 ring-[#0aa6bf] shadow-sm"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${badgeClass}`}
                          >
                            {badgeLabel}
                          </span>
                          <span className="text-sm font-bold text-[#333]">
                            {user.role === "HOST"
                              ? `$${b.hostPayoutUsd}`
                              : `$${b.totalPriceUsd}`}
                          </span>
                        </div>
                        <div className="font-bold text-base text-[#333]">
                          {localizeCityName(b.city, locale)} — {b.durationHours}{" "}
                          {t.common.hourUnit}
                        </div>
                        <div className="text-xs text-[#6c6c73] mt-1">
                          {formatUzDate(b.startDate)} ({b.startTime}) ·{" "}
                          {b.groupSize} {t.common.personUnit} ·{" "}
                          {user.role === "GUEST"
                            ? b.host
                              ? `${b.host.fullName}`
                              : t.dashboard.status.OPEN
                            : `${b.guest.fullName}`}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeBooking && (
                  <div className="lg:col-span-7 bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col overflow-hidden">
                    <div className="p-6 border-b border-gray-200 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="font-league text-2xl font-bold text-[#444]">
                            {localizeCityName(activeBooking.city, locale)}
                          </h2>
                          <p className="text-sm text-[#6c6c73]">
                            {formatUzDate(activeBooking.startDate)} ·{" "}
                            {activeBooking.startTime} ·{" "}
                            {activeBooking.durationHours} {t.common.hourUnit} ·{" "}
                            {activeBooking.groupSize} {t.common.personUnit}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-[#0aa6bf]">
                            ${activeBooking.totalPriceUsd} USD
                          </div>
                          <div className="text-xs text-[#6c6c73]">
                            Escrow:{" "}
                            {t.dashboard.escrow[
                              activeBooking.escrowStatus as keyof typeof t.dashboard.escrow
                            ] ?? activeBooking.escrowStatus}
                          </div>
                        </div>
                      </div>

                      {activeBooking.notes && (
                        <p className="text-sm text-[#555] bg-gray-50 p-3.5 rounded border border-gray-200">
                          {activeBooking.notes}
                        </p>
                      )}

                      {user.role === "HOST" &&
                        activeBooking.status === "PENDING_HOST" && (
                          <div className="bg-sky-50 border border-sky-200 rounded p-4 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-sm text-sky-900 font-semibold">
                              {activeBooking.guest.fullName}
                            </span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleAcceptBroadcastOrDirect(
                                    activeBooking.id,
                                    "DECLINE"
                                  )
                                }
                                className="px-3.5 py-1.5 rounded border border-gray-300 bg-white text-xs font-semibold text-gray-700 cursor-pointer"
                              >
                                {t.dashboard.rejectDirectBtn}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleAcceptBroadcastOrDirect(
                                    activeBooking.id,
                                    "ACCEPT"
                                  )
                                }
                                className="px-4 py-1.5 rounded bg-[#0aa6bf] text-white text-xs font-semibold cursor-pointer"
                              >
                                {t.dashboard.acceptDirectBtn} ($
                                {activeBooking.hostPayoutUsd})
                              </button>
                            </div>
                          </div>
                        )}

                      {user.role === "GUEST" &&
                        activeBooking.status === "ASSIGNED" && (
                          <div className="bg-[#F4F9FA] border border-[#0aa6bf]/30 rounded p-4 space-y-3">
                            <div className="text-sm font-bold text-[#333]">
                              {t.dashboard.payBoxTitle} —{" "}
                              {activeBooking.host?.fullName}
                            </div>
                            <p className="text-xs text-[#6c6c73]">
                              {t.dashboard.payBoxDesc}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              {[
                                { id: "PAYME", label: "Payme" },
                                { id: "CLICK", label: "Click" },
                                { id: "VISA_MC", label: "Visa / Mastercard" },
                              ].map((m) => (
                                <button
                                  type="button"
                                  key={m.id}
                                  onClick={() => setPayMethod(m.id)}
                                  className={`px-3.5 py-1.5 rounded text-xs font-bold border cursor-pointer ${
                                    payMethod === m.id
                                      ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                                      : "bg-white text-[#555] border-gray-300"
                                  }`}
                                >
                                  {m.label}
                                </button>
                              ))}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handlePayEscrow(activeBooking.id)}
                                className="ml-auto bg-[#ed327d] hover:bg-[#cc2a6b] text-white text-xs font-bold px-5 py-2 rounded cursor-pointer"
                              >
                                {t.dashboard.payBtnPrefix} ($
                                {activeBooking.totalPriceUsd})
                              </button>
                            </div>
                          </div>
                        )}

                      {user.role === "GUEST" &&
                        activeBooking.status === "CONFIRMED" && (
                          <div className="bg-emerald-50/70 border border-emerald-200 rounded p-4 space-y-3">
                            <div className="text-sm font-bold text-emerald-950">
                              {t.dashboard.completeBoxTitle}
                            </div>
                            <p className="text-xs text-emerald-900/80">
                              {t.dashboard.completeBoxDesc}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <button
                                    type="button"
                                    key={s}
                                    onClick={() => setRating(s)}
                                    aria-label={`${s}`}
                                    className={`text-xl cursor-pointer ${
                                      s <= rating
                                        ? "text-[#fcc90f]"
                                        : "text-gray-300"
                                    }`}
                                  >
                                    ★
                                  </button>
                                ))}
                              </div>
                              <input
                                type="text"
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder={t.dashboard.commentPlaceholder}
                                className="flex-1 min-w-[180px] h-[36px] px-3 rounded border border-gray-300 bg-white text-xs"
                              />
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleComplete(activeBooking.id)}
                                className="bg-[#3cba94] hover:opacity-90 text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
                              >
                                {t.dashboard.completeBtn}
                              </button>
                            </div>
                          </div>
                        )}
                    </div>

                    <div className="p-5 space-y-3 min-h-[240px] max-h-[340px] overflow-y-auto bg-white">
                      {(!activeBooking.messages ||
                        activeBooking.messages.length === 0) && (
                        <p className="text-center text-xs text-gray-400 py-12">
                          {activeBooking.status === "OPEN"
                            ? t.dashboard.chatLocked
                            : t.dashboard.chatEmpty}
                        </p>
                      )}

                      {activeBooking.messages?.map((m) => {
                        const mine = m.senderId === user.id;
                        return (
                          <div
                            key={m.id}
                            className={`flex ${
                              mine ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[78%] rounded-lg px-4 py-2.5 text-sm ${
                                mine
                                  ? "bg-[#0aa6bf] text-white"
                                  : "bg-gray-100 text-[#333]"
                              }`}
                            >
                              <div
                                className={`text-[11px] font-semibold mb-0.5 ${
                                  mine ? "text-white/80" : "text-gray-500"
                                }`}
                              >
                                {m.sender.fullName}
                              </div>
                              <div>{m.content}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {activeBooking.status !== "OPEN" &&
                      activeBooking.status !== "CANCELLED" && (
                        <form
                          onSubmit={handleSendMessage}
                          className="p-3 bg-gray-50 border-t border-gray-200 flex gap-2"
                        >
                          <input
                            type="text"
                            value={msgText}
                            onChange={(e) => setMsgText(e.target.value)}
                            placeholder={t.dashboard.chatPlaceholder}
                            className="flex-1 h-[40px] px-3 rounded border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#0aa6bf]"
                          />
                          <button
                            type="submit"
                            className="bg-[#0aa6bf] hover:bg-[#098497] text-white font-semibold text-sm px-5 rounded cursor-pointer"
                          >
                            {t.dashboard.sendBtn}
                          </button>
                        </form>
                      )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <LokafyFooter />
    </div>
  );
}
