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
  SUPPORTED_LANGUAGES,
  UZ_CITIES,
} from "@/types/lokafy";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  ) : (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  );
}

function RegisterFormContent({
  initialRole,
}: {
  initialRole: "GUEST" | "HOST";
}) {
  const router = useRouter();
  const { setUserSession, notifyToast } = useAuth();
  const { locale, t } = useLanguage();

  const [role, setRole] = useState<"GUEST" | "HOST">(initialRole);
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [hearAboutUs, setHearAboutUs] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [city, setCity] = useState<string>("Toshkent");
  const [hourlyRateUsd, setHourlyRateUsd] = useState<number>(15);
  const [tagline, setTagline] = useState("");
  const [bio, setBio] = useState("");
  const [langs, setLangs] = useState<string[]>(["en", "ru", "uz"]);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        const cats: CategoryItem[] = d.categories || [];
        setCategories(cats);
        if (cats.length) {
          setSelectedCats(cats.slice(0, 2).map((c) => c.id));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleItem = (
    arr: string[],
    setArr: React.Dispatch<React.SetStateAction<string[]>>,
    id: string
  ) => {
    setArr(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
  };

  const handleSocialSignUp = async (provider: "google" | "facebook") => {
    setSubmitting(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUserSession(data.user);
        notifyToast(
          t.login.socialSuccessTitle,
          t.login.socialSuccessBody,
          "success"
        );
        router.push("/");
      } else {
        setErrorMsg(t.register.errGeneric);
      }
    } catch {
      setErrorMsg(t.login.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password !== confirmPassword) {
      setErrorMsg(t.register.errMismatch);
      return;
    }
    if (!acceptTerms) {
      setErrorMsg(t.register.errTerms);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          firstName,
          lastName,
          email,
          password,
          hearAboutUs,
          city,
          hourlyRateUsd,
          tagline,
          bio,
          languages: langs,
          categoryIds: selectedCats,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t.register.errGeneric);
        setSubmitting(false);
        return;
      }

      setUserSession(data.user);
      if (role === "HOST") {
        notifyToast(
          t.register.successHostTitle,
          t.register.successHostBody,
          "success"
        );
        router.push("/dashboard");
      } else {
        notifyToast(
          t.register.successGuestTitle,
          t.register.successGuestBody,
          "success"
        );
        router.push("/");
      }
    } catch {
      setErrorMsg(t.login.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[500px] mt-28 md:mt-36 mb-20 font-nunito">
      <h1 className="font-league text-3xl md:text-4xl font-bold text-[#444] text-center mb-5">
        {role === "HOST" ? t.register.titleHost : t.register.titleGuest}
      </h1>

      {/* Role Switcher */}
      <div className="grid grid-cols-2 border-b border-gray-200 mb-7">
        <button
          type="button"
          onClick={() => setRole("GUEST")}
          className={`pb-3 text-sm font-bold uppercase tracking-wide transition cursor-pointer border-b-2 ${
            role === "GUEST"
              ? "border-[#0aa6bf] text-[#0aa6bf]"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          {t.register.tabGuest}
        </button>
        <button
          type="button"
          onClick={() => setRole("HOST")}
          className={`pb-3 text-sm font-bold uppercase tracking-wide transition cursor-pointer border-b-2 ${
            role === "HOST"
              ? "border-[#ed327d] text-[#ed327d]"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          {t.register.tabHost}
        </button>
      </div>

      {/* Social Sign-up Row */}
      <div className="flex flex-row items-center justify-center">
        <p className="mb-0 mr-4 text-lg text-[#444]">
          {t.register.orSignInWith}
        </p>

        <button
          type="button"
          disabled={submitting}
          onClick={() => handleSocialSignUp("google")}
          aria-label={t.login.googleAria}
          className="flex justify-center items-center mx-1.5 w-[40px] h-[40px] rounded-full bg-white border border-gray-300 shadow-sm hover:shadow-md transition cursor-pointer"
        >
          <svg className="w-[20px] h-[20px]" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.1 0 10 0 12s.6 3.9 1.6 5.6l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.9 7.4 23 12 23z"
            />
          </svg>
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() => handleSocialSignUp("facebook")}
          aria-label={t.login.facebookAria}
          className="flex justify-center items-center mx-1.5 w-[40px] h-[40px] rounded-full bg-[#3b5998] hover:bg-[#2d4373] text-white shadow-[0_4px_9px_-4px_#3b5998] transition cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-[24px] h-[24px]"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 2.04c-5.5 0-9.96 4.46-9.96 9.96 0 4.99 3.66 9.12 8.44 9.88v-7h-2.54v-2.88h2.54v-2.11c0-2.54 1.54-3.95 3.84-3.95 1.09 0 2.03.08 2.3.12v2.67h-1.58c-1.24 0-1.48.59-1.48 1.45v1.91h2.97l-.39 2.88h-2.58v7c4.78-.76 8.44-4.89 8.44-9.88 0-5.5-4.46-9.96-9.96-9.96z" />
          </svg>
        </button>
      </div>

      <div className="my-5 flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-neutral-300 after:mt-0.5 after:flex-1 after:border-t after:border-neutral-300">
        <p className="mx-4 mb-0 text-center font-semibold text-[#444]">
          {t.register.orText}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errorMsg && (
          <div className="text-sm text-[#ce0909] bg-red-50 border border-red-200 rounded px-3.5 py-2.5 text-center">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1">
              {t.register.firstName} *
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1">
              {t.register.lastName} *
            </label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#444] mb-1">
            {t.register.email} *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1">
              {t.register.password} *
            </label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-[40px] pl-3 pr-9 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password"
                className="absolute right-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1">
              {t.register.confirmPassword} *
            </label>
            <div className="relative flex items-center">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-[40px] pl-3 pr-9 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label="Toggle confirm password"
                className="absolute right-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>
          </div>
        </div>

        {role === "GUEST" ? (
          <div>
            <label className="block text-sm font-semibold text-[#444] mb-1">
              {t.register.hearAboutLabel}
            </label>
            <select
              value={hearAboutUs}
              onChange={(e) => setHearAboutUs(e.target.value)}
              className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
            >
              <option value="">{t.register.hearPlaceholder}</option>
              {t.register.hearOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="space-y-3 pt-1 border-t border-gray-100">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-[#444] mb-1">
                  {t.register.cityLabel} *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm bg-white focus:outline-none focus:border-[#0aa6bf]"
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
                  {t.register.hourlyRateLabel}
                </label>
                <input
                  type="number"
                  min={8}
                  max={50}
                  value={hourlyRateUsd}
                  onChange={(e) => setHourlyRateUsd(Number(e.target.value))}
                  className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.register.taglineLabel} *
              </label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={t.register.taglinePlaceholder}
                className="w-full h-[40px] px-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.register.bioLabel} *
              </label>
              <textarea
                rows={2}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t.register.bioPlaceholder}
                className="w-full p-3 rounded border border-gray-300 text-sm focus:outline-none focus:border-[#0aa6bf]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.register.languagesLabel}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SUPPORTED_LANGUAGES.map((l) => {
                  const active = langs.includes(l.code);
                  return (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => toggleItem(langs, setLangs, l.code)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                          : "bg-white text-[#555] border-gray-300 hover:border-[#0aa6bf]"
                      }`}
                    >
                      {l.label.split(" ")[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {categories.length > 0 && (
              <div>
                <label className="block text-sm font-semibold text-[#444] mb-1">
                  {t.register.categoriesLabel}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((c) => {
                    const active = selectedCats.includes(c.id);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() =>
                          toggleItem(selectedCats, setSelectedCats, c.id)
                        }
                        className={`px-2.5 py-1 rounded text-xs font-semibold border transition cursor-pointer ${
                          active
                            ? "bg-[#0aa6bf] text-white border-[#0aa6bf]"
                            : "bg-white text-[#555] border-gray-300 hover:border-[#0aa6bf]"
                        }`}
                      >
                        {localizeCategoryName(c, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          <input
            id="terms"
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="w-4 h-4 accent-[#0aa6bf] cursor-pointer"
          />
          <label htmlFor="terms" className="text-sm text-[#444] cursor-pointer">
            {t.register.termsPrefix}{" "}
            <span className="text-[#0aa6bf] underline">
              {t.register.termsLink}
            </span>{" "}
            {t.register.termsSuffix}
          </label>
        </div>

        <div className="flex flex-col gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-[#ed327d] hover:bg-[#cc2a6b] disabled:opacity-50 text-white font-semibold rounded shadow-sm transition cursor-pointer"
          >
            {submitting
              ? t.register.submitting
              : role === "HOST"
              ? t.register.submitHost
              : t.register.submitGuest}
          </button>

          <p className="font-semibold text-sm text-center text-[#444]">
            {t.register.alreadyHave}{" "}
            <Link
              href="/auth/login"
              className="text-[#0aa6bf] underline hover:text-[#098497]"
            >
              {t.register.signInLink}
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}

function RegisterPageInner() {
  const searchParams = useSearchParams();
  const urlRole: "GUEST" | "HOST" =
    searchParams.get("role") === "HOST" ? "HOST" : "GUEST";
  return <RegisterFormContent key={urlRole} initialRole={urlRole} />;
}

export default function LokafyRegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <LokafyNavbar />
      <main className="grow flex items-start justify-center px-4">
        <Suspense
          fallback={<div className="mt-40 text-sm text-gray-400">...</div>}
        >
          <RegisterPageInner />
        </Suspense>
      </main>
      <LokafyFooter />
    </div>
  );
}
