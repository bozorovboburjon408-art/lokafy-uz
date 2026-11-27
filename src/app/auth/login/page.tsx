"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LokafyNavbar from "@/components/LokafyNavbar";
import LokafyFooter from "@/components/LokafyFooter";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { localizeCityName } from "@/lib/i18n";

export default function LokafyLoginPage() {
  const router = useRouter();
  const { setUserSession, notifyToast } = useAuth();
  const { locale, t } = useLanguage();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showQuickAccounts, setShowQuickAccounts] = useState(false);

  const performLogin = async (loginEmail: string, loginPass: string) => {
    setDisabled(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t.login.loginFailed);
        setDisabled(false);
        return;
      }
      setUserSession(data.user);
      notifyToast(
        t.login.welcomeTitle,
        `${data.user.fullName} ${t.login.welcomeBodySuffix}`,
        "success"
      );
      router.push(data.user.role === "HOST" ? "/dashboard" : "/");
    } catch {
      setErrorMsg(t.login.networkError);
    } finally {
      setDisabled(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleSocialLogin = async (provider: "google" | "facebook") => {
    setDisabled(true);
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
      }
    } finally {
      setDisabled(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <LokafyNavbar />

      <main className="grow flex items-start justify-center px-4">
        <div className="w-full max-w-[440px] mt-28 md:mt-36 mb-16 md:mb-24 font-nunito">
          <h1 className="font-league text-3xl md:text-4xl font-bold text-[#444] text-center mb-6">
            {t.login.title}
          </h1>

          {/* Top Social Row */}
          <div className="flex flex-row items-center justify-center">
            <p className="mb-0 mr-4 text-lg text-[#444]">{t.login.signInWith}</p>

            {/* Google Circle Button */}
            <button
              type="button"
              disabled={disabled}
              onClick={() => handleSocialLogin("google")}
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

            {/* Facebook Circle Button */}
            <button
              type="button"
              disabled={disabled}
              onClick={() => handleSocialLogin("facebook")}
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

          {/* Horizontal Divider */}
          <div className="my-5 flex items-center before:mt-0.5 before:flex-1 before:border-t before:border-neutral-300 after:mt-0.5 after:flex-1 after:border-t after:border-neutral-300">
            <p className="mx-4 mb-0 text-center font-semibold text-[#444]">
              {t.login.orText}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="text-sm text-[#ce0909] bg-red-50 border border-red-200 rounded px-3.5 py-2.5 text-center">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.login.emailLabel}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-gray-400 pointer-events-none">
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
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </span>
                <input
                  type="email"
                  required
                  disabled={disabled}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.login.emailPlaceholder}
                  className="w-full h-[42px] pl-10 pr-3 rounded border border-gray-300 text-[#333] text-sm focus:outline-none focus:border-[#0aa6bf] focus:ring-1 focus:ring-[#0aa6bf]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#444] mb-1">
                {t.login.passwordLabel}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-gray-400 pointer-events-none">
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
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  disabled={disabled}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.login.passwordPlaceholder}
                  className="w-full h-[42px] pl-10 pr-10 rounded border border-gray-300 text-[#333] text-sm focus:outline-none focus:border-[#0aa6bf] focus:ring-1 focus:ring-[#0aa6bf]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                  aria-label="Toggle password"
                >
                  {showPassword ? (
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
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-row items-center justify-between pt-2">
              <button
                type="submit"
                disabled={disabled}
                className="inline-block rounded bg-[#ed327d] hover:bg-[#cc2a6b] disabled:opacity-50 px-8 py-2.5 text-sm font-semibold uppercase tracking-wide text-white shadow-[0_4px_9px_-4px_#ed327d] transition duration-150 cursor-pointer"
              >
                {disabled ? t.login.submittingBtn : t.login.submitBtn}
              </button>

              <button
                type="button"
                onClick={() =>
                  notifyToast(
                    t.login.forgotLink,
                    t.login.forgotTitle,
                    "info"
                  )
                }
                className="text-[#0aa6bf] hover:underline text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                {t.login.forgotLink}
              </button>
            </div>
          </form>

          {/* Don't have an account? Register */}
          <div className="flex flex-wrap justify-center gap-1 mt-6 text-sm font-semibold text-[#444]">
            <span>{t.login.noAccount}</span>
            <Link
              href="/auth/register?role=GUEST"
              className="text-[#ed327d] hover:text-[#cc2a6b] hover:underline transition"
            >
              {t.login.createTraveler}
            </Link>
            <span>{t.login.orInline}</span>
            <Link
              href="/auth/register?role=HOST"
              className="text-[#0aa6bf] hover:underline transition"
            >
              {t.login.becomeHost}
            </Link>
          </div>

          {/* Discreet Demo Accounts */}
          <div className="mt-10 pt-5 border-t border-gray-100 text-center">
            <button
              type="button"
              onClick={() => setShowQuickAccounts((v) => !v)}
              className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              {showQuickAccounts ? t.login.hideDemo : t.login.showDemo}{" "}
              {showQuickAccounts ? "▴" : "▾"}
            </button>

            {showQuickAccounts && (
              <div className="mt-3 grid grid-cols-1 gap-2 text-left bg-gray-50 p-3 rounded border border-gray-200 text-xs">
                <button
                  type="button"
                  onClick={() => performLogin("liam@example.com", "lokafy123")}
                  className="px-3 py-2 rounded bg-white border border-gray-200 hover:border-[#0aa6bf] flex justify-between items-center cursor-pointer"
                >
                  <span>
                    <strong>Liam Carter</strong> ({t.login.demoGuest})
                  </span>
                  <span className="text-gray-400">liam@example.com</span>
                </button>
                <button
                  type="button"
                  onClick={() => performLogin("aziza@lokafy.uz", "lokafy123")}
                  className="px-3 py-2 rounded bg-white border border-gray-200 hover:border-[#0aa6bf] flex justify-between items-center cursor-pointer"
                >
                  <span>
                    <strong>Aziza Karimova</strong> ({localizeCityName("Toshkent", locale)})
                  </span>
                  <span className="text-gray-400">aziza@lokafy.uz</span>
                </button>
                <button
                  type="button"
                  onClick={() => performLogin("dilshod@lokafy.uz", "lokafy123")}
                  className="px-3 py-2 rounded bg-white border border-gray-200 hover:border-[#0aa6bf] flex justify-between items-center cursor-pointer"
                >
                  <span>
                    <strong>Dilshod Toshmatov</strong> ({localizeCityName("Toshkent togʻlari", locale)})
                  </span>
                  <span className="text-gray-400">dilshod@lokafy.uz</span>
                </button>
                <button
                  type="button"
                  onClick={() => performLogin("sardor@lokafy.uz", "lokafy123")}
                  className="px-3 py-2 rounded bg-white border border-gray-200 hover:border-[#0aa6bf] flex justify-between items-center cursor-pointer"
                >
                  <span>
                    <strong>Sardor Rahimov</strong> ({localizeCityName("Samarqand", locale)})
                  </span>
                  <span className="text-gray-400">sardor@lokafy.uz</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <LokafyFooter />
    </div>
  );
}
