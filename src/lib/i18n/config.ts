export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Choisit la valeur traduite d'un champ bilingue, avec repli sur le français. */
export function pick<T extends string | string[] | null | undefined>(locale: Locale, fr: T, en: T): T {
  if (locale === "en" && en && (Array.isArray(en) ? en.length > 0 : en.trim() !== "")) return en;
  return fr;
}
