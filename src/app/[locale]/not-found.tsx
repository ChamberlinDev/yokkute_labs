import { headers } from "next/headers";
import { ArrowLeft } from "lucide-react";
import { ButtonLink } from "@/components/shared/button-link";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";

export default async function NotFound() {
  const h = await headers();
  const lang = (h.get("x-next-url") ?? h.get("referer") ?? "").match(/\/(fr|en)(\/|$)/)?.[1];
  const locale = isLocale(lang) ? lang : "fr";
  const t = getDictionary(locale).common;
  return (
    <section className="dark relative isolate flex min-h-[80vh] items-center overflow-hidden bg-background pt-28 text-foreground">
      <div className="bg-grid mask-radial absolute inset-0 -z-10 opacity-70" aria-hidden />
      <div className="mx-auto max-w-xl px-6 text-center">
        <p className="font-mono text-sm text-brand-glow">404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">{t.notFoundTitle}</h1>
        <p className="mt-4 text-muted-foreground">{t.notFoundText}</p>
        <ButtonLink href={`/${locale}`} size="lg" className="mt-8 h-11 rounded-xl px-5">
          <ArrowLeft /> {t.backHome}
        </ButtonLink>
      </div>
    </section>
  );
}
