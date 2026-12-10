import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import type { Locale } from "@/lib/i18n/config";

import { SETTING_DEFAULTS } from "./settings-defaults";

export { SETTING_DEFAULTS };

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type Settings = Record<SettingKey, string>;

const loadSettingRows = unstable_cache(
  () => db.siteSetting.findMany({ select: { key: true, value: true } }),
  ["site-settings"],
  { tags: ["content"] },
);

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await loadSettingRows();
  const values: Record<string, string> = { ...SETTING_DEFAULTS };
  for (const row of rows) if (row.value !== null && row.key in SETTING_DEFAULTS) values[row.key] = row.value;
  return values as Settings;
});

/** Réglage localisé : utilise la variante `_en` si elle existe et n'est pas vide. */
export function localized(settings: Settings, key: SettingKey, locale: Locale) {
  if (locale === "en") {
    const enKey = `${key}_en` as SettingKey;
    if (enKey in settings && settings[enKey]?.trim()) return settings[enKey];
  }
  return settings[key];
}

/** Préfixe une URL interne par la langue courante (ex. /contact → /fr/contact). */
export function localizeHref(href: string, locale: Locale) {
  if (!href) return `/${locale}`;
  if (href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return href;
  if (/^\/(fr|en)(\/|$)/.test(href)) return href;
  return `/${locale}${href.startsWith("/") ? href : `/${href}`}`.replace(/\/$/, "") || `/${locale}`;
}

export function whatsappLink(settings: Settings, text?: string) {
  const number = settings.whatsapp_number.replace(/\D/g, "");
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function phoneHref(settings: Settings) {
  return `tel:${settings.contact_phone.replace(/[^\d+]/g, "")}`;
}
