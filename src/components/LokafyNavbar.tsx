"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import LokafyLogo from "./LokafyLogo";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { LOCALE_OPTIONS } from "@/lib/i18n";

interface LokafyNavbarProps {
  transparentOnTop?: boolean;
}

export default function LokafyNavbar({
  transparentOnTop = false,
}: LokafyNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, unreadCount, notifications, markNotificationsRead, logout } =
    useAuth();
  const { locale, setLocale, t } = useLanguage();

  const [scrolled, setScrolled] = useState(false);
  const [regDropdown, setRegDropdown] = useState(false);
  const [notifDropdown, setNotifDropdown] = useState(false);
  const [langDropdown, setLangDropdown] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const regRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (regRef.current && !regRef.current.contains(e.target as Node)) {
        setRegDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifDropdown(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangDropdown(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setRegDropdown(false);
        setNotifDropdown(false);
        setLangDropdown(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const isTransparent = transparentOnTop && !scrolled && !mobileOpen;
  const linkColor = isTransparent
    ? "text-white hover:text-[#38d9f0]"
    : "text-[#444] hover:text-[#0aa6bf]";

  const currentLocaleOption =
    LOCALE_OPTIONS.find((opt) => opt.code === locale) || LOCALE_OPTIONS[0];

  const firstName = user?.firstName || user?.fullName.split(" ")[0] || "";

  return (
    <header>
      <nav
        className={`font-nunito fixed top-0 left-0 w-full h-[80px] z-50 transition-all duration-300 flex items-center ${
          isTransparent
            ? "bg-gradient-to-b from-black/50 to-transparent"
            : "bg-white border-b border-gray-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.05)]"
        }`}
      >
        <div className="container mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4 w-full">
          {/* Brand Logo */}
          <Link href="/" className="shrink-0 mr-2 xl:mr-6">
            <LokafyLogo className="h-9 md:h-10" inverted={isTransparent} />
          </Link>

          {/* Desktop Navigation Menu (No logo collision on lg 1024px) */}
          <div className="hidden lg:flex items-center justify-end flex-1 min-w-0">
            <ul className="flex items-center space-x-3.5 xl:space-x-6">
              {!isTransparent && pathname !== "/booking" && (
                <li className="hidden xl:block shrink-0">
                  <Link
                    href="/booking"
                    className="bg-[#ed327d] hover:bg-[#cc2a6b] text-white rounded-md px-3.5 py-2 text-[14px] font-semibold transition-colors whitespace-nowrap inline-block"
                    style={{ textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}
                  >
                    {t.nav.bookTour}
                  </Link>
                </li>
              )}

              <li className="shrink-0">
                <Link
                  href="/pricing"
                  className={`text-[13px] xl:text-[15px] font-semibold tracking-wide uppercase transition-colors whitespace-nowrap ${linkColor}`}
                >
                  {t.nav.pricing}
                </Link>
              </li>
              <li className="shrink-0">
                <Link
                  href="/cities"
                  className={`text-[13px] xl:text-[15px] font-semibold tracking-wide uppercase transition-colors whitespace-nowrap ${linkColor}`}
                >
                  {t.nav.cities}
                </Link>
              </li>
              <li className="shrink-0">
                <Link
                  href="/reviews"
                  className={`text-[13px] xl:text-[15px] font-semibold tracking-wide uppercase transition-colors whitespace-nowrap ${linkColor}`}
                >
                  {t.nav.reviews}
                </Link>
              </li>
              <li className="shrink-0">
                <Link
                  href="/#lokafyers"
                  className={`text-[13px] xl:text-[15px] font-semibold tracking-wide uppercase transition-colors whitespace-nowrap ${linkColor}`}
                >
                  {t.nav.lokafyers}
                </Link>
              </li>

              <li
                className={`text-lg select-none shrink-0 ${
                  isTransparent ? "text-white/60" : "text-gray-300"
                }`}
              >
                |
              </li>

              {!user ? (
                <li className="flex items-center space-x-3.5 xl:space-x-4 shrink-0">
                  <Link
                    href="/auth/login"
                    className={`text-[13px] xl:text-[15px] font-semibold tracking-wide uppercase transition-colors whitespace-nowrap ${linkColor}`}
                  >
                    {t.nav.signIn}
                  </Link>

                  <div className="relative shrink-0" ref={regRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setLangDropdown(false);
                        setRegDropdown((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1 text-[13px] xl:text-[15px] font-semibold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${linkColor}`}
                    >
                      {t.nav.signUp}
                      <span className="text-[11px]">▾</span>
                    </button>

                    {regDropdown && (
                      <div
                        className="absolute right-0 top-full mt-3 w-56 bg-white border border-gray-200 rounded-md py-1.5 z-50 text-[#444]"
                        style={{ boxShadow: "0 6px 30px rgba(0,0,0,0.12)" }}
                      >
                        <Link
                          href="/auth/register?role=GUEST"
                          onClick={() => setRegDropdown(false)}
                          className="block px-4 py-2.5 text-sm hover:bg-gray-50 hover:text-[#0aa6bf] font-semibold whitespace-nowrap"
                        >
                          {t.nav.asTraveler}
                        </Link>
                        <Link
                          href="/auth/register?role=HOST"
                          onClick={() => setRegDropdown(false)}
                          className="block px-4 py-2.5 text-sm hover:bg-gray-50 hover:text-[#0aa6bf] font-semibold border-t border-gray-100 whitespace-nowrap"
                        >
                          {t.nav.becomeLokafyer}
                        </Link>
                      </div>
                    )}
                  </div>
                </li>
              ) : (
                <li className="flex items-center space-x-3.5 shrink-0">
                  <Link
                    href="/dashboard"
                    className={`text-[13px] xl:text-[15px] font-bold transition-colors whitespace-nowrap ${linkColor}`}
                  >
                    {user.role === "HOST"
                      ? `${t.nav.dashboardPrefix} (${firstName})`
                      : `${t.nav.myToursPrefix} (${firstName})`}
                  </Link>

                  <div className="relative shrink-0" ref={notifRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setLangDropdown(false);
                        setNotifDropdown((v) => !v);
                        if (unreadCount > 0) markNotificationsRead();
                      }}
                      className={`relative p-1.5 transition-colors cursor-pointer ${linkColor}`}
                      aria-label={t.nav.notifications}
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                        />
                      </svg>
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-[#ed327d] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    {notifDropdown && (
                      <div
                        className="absolute right-0 top-full mt-3 w-80 bg-white border border-gray-200 rounded-md overflow-hidden z-50 text-[#444]"
                        style={{ boxShadow: "0 6px 30px rgba(0,0,0,0.12)" }}
                      >
                        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between text-xs font-bold uppercase text-gray-600">
                          <span>{t.nav.notifications}</span>
                          <Link
                            href="/dashboard"
                            onClick={() => setNotifDropdown(false)}
                            className="text-[#0aa6bf] hover:underline"
                          >
                            {t.nav.allLink}
                          </Link>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                          {notifications.length === 0 ? (
                            <p className="p-5 text-center text-xs text-gray-400">
                              {t.nav.noNotifications}
                            </p>
                          ) : (
                            notifications.slice(0, 8).map((n) => (
                              <Link
                                href="/dashboard"
                                key={n.id}
                                onClick={() => setNotifDropdown(false)}
                                className="block px-4 py-3 hover:bg-gray-50 transition"
                              >
                                <div className="text-xs font-bold text-[#333]">
                                  {n.title}
                                </div>
                                <div className="text-xs text-[#6c6c73] mt-0.5 line-clamp-2">
                                  {n.body}
                                </div>
                              </Link>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      router.push("/");
                    }}
                    className={`text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isTransparent
                        ? "text-white/85 hover:text-white"
                        : "text-gray-500 hover:text-[#ed327d]"
                    }`}
                  >
                    {t.nav.signOut}
                  </button>
                </li>
              )}

              {/* Language Dropdown */}
              <li className="relative shrink-0" ref={langRef}>
                <button
                  type="button"
                  data-testid="lang-switcher"
                  aria-haspopup="menu"
                  aria-expanded={langDropdown}
                  onClick={() => {
                    setRegDropdown(false);
                    setNotifDropdown(false);
                    setLangDropdown((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1 text-[13px] xl:text-[15px] font-bold px-2 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${linkColor}`}
                >
                  {currentLocaleOption.shortLabel}
                  <span className="text-[11px]">▾</span>
                </button>

                {langDropdown && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-3 w-44 bg-white border border-gray-200 rounded-md py-1.5 z-50 text-[#444]"
                    style={{ boxShadow: "0 6px 30px rgba(0,0,0,0.12)" }}
                  >
                    {LOCALE_OPTIONS.map((opt) => {
                      const active = opt.code === locale;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setLocale(opt.code);
                            setLangDropdown(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition cursor-pointer ${
                            active
                              ? "bg-[#F4F9FA] text-[#0aa6bf] font-bold"
                              : "hover:bg-gray-50 font-semibold text-[#444]"
                          }`}
                        >
                          <span>{opt.nativeLabel}</span>
                          <span className="text-xs opacity-70">
                            {active ? "✓" : opt.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </li>
            </ul>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className={`p-2 rounded-md focus:outline-none cursor-pointer ${
                isTransparent ? "text-white" : "text-[#0aa6bf]"
              }`}
              aria-label={t.nav.menuLabel}
            >
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                {mobileOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-[80px] bg-white border-b border-gray-200 shadow-lg z-40 lg:hidden font-nunito p-6 space-y-4">
          <div className="flex flex-col space-y-3 text-base font-semibold text-[#444]">
            <Link
              href="/booking"
              onClick={() => setMobileOpen(false)}
              className="text-[#ed327d]"
            >
              {t.nav.bookTour}
            </Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)}>
              {t.nav.mobilePricing}
            </Link>
            <Link href="/cities" onClick={() => setMobileOpen(false)}>
              {t.nav.mobileCities}
            </Link>
            <Link href="/reviews" onClick={() => setMobileOpen(false)}>
              {t.nav.mobileReviews}
            </Link>
            <Link href="/#lokafyers" onClick={() => setMobileOpen(false)}>
              {t.nav.mobileLokafyers}
            </Link>
            <hr className="border-gray-200" />
            {!user ? (
              <>
                <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                  {t.nav.mobileSignIn}
                </Link>
                <Link
                  href="/auth/register?role=GUEST"
                  onClick={() => setMobileOpen(false)}
                >
                  {t.nav.mobileRegisterGuest}
                </Link>
                <Link
                  href="/auth/register?role=HOST"
                  onClick={() => setMobileOpen(false)}
                  className="text-[#0aa6bf]"
                >
                  {t.nav.mobileBecomeHost}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="text-[#0aa6bf]"
                >
                  {t.nav.dashboardPrefix} ({user.fullName})
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-left text-gray-500 cursor-pointer"
                >
                  {t.nav.mobileSignOut}
                </button>
              </>
            )}

            <div className="pt-2 border-t border-gray-200 flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-gray-500">
                {t.nav.languageLabel}
              </span>
              <div className="flex items-center gap-2">
                {LOCALE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setLocale(opt.code);
                      setMobileOpen(false);
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold border transition cursor-pointer ${
                      locale === opt.code
                        ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                        : "bg-gray-50 text-[#555] border-gray-200"
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
