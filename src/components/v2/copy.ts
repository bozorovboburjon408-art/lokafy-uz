import type { Locale } from "@/lib/i18n";

/** Folio labels for /v2 chapters (index = data-folio). Everything else reuses t.home. */
export const FOLIO: Record<Locale, string[]> = {
  uz: ["Muqova", "Qoʻshni", "Ikki qadam", "Darvoza", "Shaharlar", "Daftar", "Mezbonlik"],
  en: ["Cover", "The neighbour", "Two steps", "The gate", "Cities", "Guestbook", "Hosting"],
  ru: ["Обложка", "Сосед", "Два шага", "Ворота", "Города", "Книга гостей", "Принимать гостей"],
};

export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI"];
