import "server-only";
import fr from "./dictionaries/fr";
import en from "./dictionaries/en";
import type { Locale } from "./config";

export type { Dictionary } from "./dictionaries/fr";

const dictionaries = { fr, en };

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? fr;
}
