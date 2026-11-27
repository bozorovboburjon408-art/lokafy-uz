"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { Locale, TRANSLATIONS, TranslationDictionary } from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: TranslationDictionary;
}

const STORAGE_KEY = "lokafy_uz_locale";
const LOCALE_EVENT = "lokafy-locale-change";

const LanguageContext = createContext<LanguageContextValue>({
  locale: "uz",
  setLocale: () => {},
  t: TRANSLATIONS.uz,
});

function subscribeLocaleStore(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(LOCALE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(LOCALE_EVENT, handler);
  };
}

function getLocaleSnapshot(): Locale {
  if (typeof window === "undefined") return "uz";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "uz" || saved === "en" || saved === "ru") {
      return saved;
    }
  } catch {
    // ignore storage restriction
  }
  return "uz";
}

function getLocaleServerSnapshot(): Locale {
  return "uz";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocaleStore,
    getLocaleSnapshot,
    getLocaleServerSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage restriction
      }
      window.dispatchEvent(new Event(LOCALE_EVENT));
    }
  }, []);

  const t = TRANSLATIONS[locale] as TranslationDictionary;

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
