import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

const PAGES = ["", "/a-propos", "/services", "/partenaires", "/rejoindre", "/faq", "/contact", "/rgpd"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  return PAGES.flatMap((page) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${page}`,
      changeFrequency: page === "" ? ("weekly" as const) : ("monthly" as const),
      priority: page === "" ? 1 : page === "/services" || page === "/contact" ? 0.9 : 0.6,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${page}`])) },
    })),
  );
}
