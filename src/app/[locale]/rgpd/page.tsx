import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Container, Section } from "@/components/site/section";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/[locale]/rgpd">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).privacy;
  return { title: t.metaTitle, alternates: { canonical: `/${locale}/rgpd` } };
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/rgpd">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.privacy;
  const settings = await getSettings();

  // Remplace {email} par un lien cliquable.
  const withEmail = (text: string) => {
    const [before, after] = text.split("{email}");
    if (after === undefined) return text;
    return (
      <>
        {before}
        <a href={`mailto:${settings.contact_email}`} className="font-medium text-brand underline-offset-4 hover:underline">
          {settings.contact_email}
        </a>
        {after}
      </>
    );
  };

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} text={`${dict.common.lastUpdated} : ${t.updated}`} />
      <Section>
        <Container className="grid gap-12 lg:grid-cols-[220px_1fr]">
          <aside className="hidden lg:block">
            <nav className="sticky top-28 text-sm" aria-label={t.onThisPage}>
              <p className="mb-3 font-mono text-xs tracking-wider text-muted-foreground uppercase">{t.onThisPage}</p>
              <ol className="space-y-2 border-l">
                {t.sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="-ml-px block border-l-2 border-transparent pl-4 text-muted-foreground hover:border-brand hover:text-foreground">
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
          <article className="max-w-3xl space-y-12">
            {t.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="flex items-baseline gap-3 text-xl font-semibold tracking-tight sm:text-2xl">
                  <span className="font-mono text-sm text-brand">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </h2>
                <div className="mt-4 space-y-3 leading-relaxed text-muted-foreground">
                  {"paragraphs" in s && s.paragraphs?.map((p) => <p key={p.slice(0, 24)}>{withEmail(p)}</p>)}
                  {"items" in s && s.items && (
                    <ul className="space-y-2">
                      {s.items.map((item) => {
                        const [label, ...rest] = item.split(" : ");
                        return (
                          <li key={item.slice(0, 24)} className="flex gap-3">
                            <ShieldCheck className="mt-1 size-4 shrink-0 text-brand" />
                            <span>
                              {rest.length ? (
                                <>
                                  <strong className="font-medium text-foreground">{label} :</strong> {rest.join(" : ")}
                                </>
                              ) : (
                                item.includes(": ") ? (
                                  <>
                                    <strong className="font-medium text-foreground">{item.split(": ")[0]}:</strong> {item.split(": ").slice(1).join(": ")}
                                  </>
                                ) : (
                                  item
                                )
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {"closing" in s && s.closing && <p>{withEmail(s.closing)}</p>}
                </div>
              </section>
            ))}
            <Link
              href={`/${locale}/contact`}
              className="group inline-flex items-center gap-2 rounded-2xl border bg-accent/50 px-5 py-4 font-medium transition-colors hover:bg-accent"
            >
              {t.cta}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </article>
        </Container>
      </Section>
    </>
  );
}
