import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Users } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { StatStrip } from "@/components/site/stat-strip";
import { ScrollspyNav } from "@/components/site/scrollspy-nav";
import { CtaBand } from "@/components/site/cta-band";
import { DynamicIcon } from "@/components/shared/icon";
import { ButtonLink } from "@/components/shared/button-link";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getServices } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/services">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).services;
  return { title: t.metaTitle, description: t.hero.text, alternates: { canonical: `/${locale}/services` } };
}

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale).services;
  const services = await getServices(locale);
  const contact = `/${locale}/contact`;

  return (
    <>
      <PageHero eyebrow={t.hero.eyebrow} title={t.hero.title} text={t.hero.text}>
        <Reveal delay={0.2}>
          <StatStrip stats={t.stats} className="dark mx-auto mt-10 max-w-xl bg-card/60" />
        </Reveal>
      </PageHero>

      <Section className="pb-0 sm:pb-0">
        <Container className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow={t.intro.eyebrow} title={t.intro.title} />
          </Reveal>
          <Reveal delay={0.1} className="space-y-4 text-pretty text-muted-foreground sm:text-lg lg:pt-10">
            <p>{t.intro.text1}</p>
            <p>{t.intro.text2}</p>
          </Reveal>
          <Reveal className="relative h-72 overflow-hidden rounded-3xl sm:h-96 lg:col-span-2">
            <Image src="/images/boardroom.jpg" alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
          </Reveal>
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <ScrollspyNav title={t.hero.eyebrow} items={services.map((s) => ({ id: s.slug, label: s.title }))} />
            </div>
          </aside>

          <div className="space-y-6">
            {services.length === 0 && (
              <p className="rounded-3xl border border-dashed p-12 text-center text-muted-foreground">{t.labels.empty}</p>
            )}
            {services.map((s, i) => (
              <Reveal key={s.id}>
                <article id={s.slug} className="group scroll-mt-28 overflow-hidden rounded-3xl border bg-card transition-shadow hover:shadow-lg">
                  <div className="grid gap-0 md:grid-cols-[1fr_280px]">
                    <div className="p-7 sm:p-9">
                      <div className="flex items-center gap-3">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-brand">
                          <DynamicIcon name={s.icon} className="size-5.5" />
                        </span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {t.labels.step} {String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                      {s.badge && (
                        <p className="mt-6 inline-flex rounded-full border border-brand/20 bg-accent/60 px-2.5 py-1 text-xs font-medium text-accent-foreground">
                          {s.badge}
                        </p>
                      )}
                      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
                      <p className="mt-4 leading-relaxed text-pretty text-muted-foreground">{s.description}</p>
                      {s.audience && (
                        <div className="mt-6 flex gap-3 rounded-2xl bg-muted/60 p-4 text-sm">
                          <Users className="mt-0.5 size-4 shrink-0 text-brand" />
                          <p>
                            <span className="font-medium">{t.labels.audience} · </span>
                            <span className="text-muted-foreground">{s.audience}</span>
                          </p>
                        </div>
                      )}
                      <ButtonLink href={`${contact}?service=${s.slug}`} variant="outline" className="group/btn mt-6 h-10 rounded-xl px-4">
                        {t.labels.cta}
                        <ArrowRight className="transition-transform group-hover/btn:translate-x-0.5" />
                      </ButtonLink>
                    </div>
                    {s.deliverables.length > 0 && (
                      <div className="dark relative overflow-hidden border-t bg-background p-7 text-foreground md:border-t-0 md:border-l">
                        <div className="bg-grid absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent)]" aria-hidden />
                        <div className="absolute -right-16 -bottom-16 size-48 rounded-full bg-brand-glow/20 blur-3xl" aria-hidden />
                        <p className="relative font-mono text-xs tracking-wider text-muted-foreground uppercase">{t.labels.deliverables}</p>
                        <ul className="relative mt-5 space-y-3">
                          {s.deliverables.map((d) => (
                            <li key={d} className="flex items-start gap-2.5 text-sm">
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-glow" />
                              {d}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand title={t.cta.title} text={t.cta.text} primary={{ label: t.cta.button, href: contact }} />
    </>
  );
}
