import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BookOpen, Building2, CheckCircle2, Globe2, Laptop, Mail, MapPin, Rocket } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { CareersForm } from "@/components/site/careers-form";
import { CtaBand } from "@/components/site/cta-band";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getSettings, localized } from "@/lib/settings";

const WHY_ICONS = [Rocket, BookOpen, Globe2];

export async function generateMetadata({ params }: PageProps<"/[locale]/rejoindre">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).careers;
  return { title: t.metaTitle, description: t.hero.text, alternates: { canonical: `/${locale}/rejoindre` } };
}

export default async function CareersPage({ params }: PageProps<"/[locale]/rejoindre">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.careers;
  const settings = await getSettings();

  return (
    <>
      <PageHero eyebrow={t.hero.eyebrow} title={t.hero.title} text={t.hero.text} badges={t.hero.badges} />

      <Section>
        <Container>
          <Reveal>
            <SectionHeading eyebrow={t.why.eyebrow} title={t.why.title} />
          </Reveal>
          <Reveal className="relative mt-12 h-72 overflow-hidden rounded-3xl sm:h-[26rem]">
            <Image src="/images/coding-session.jpg" alt="" fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </Reveal>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {t.why.items.map((item, i) => {
              const Icon = WHY_ICONS[i % WHY_ICONS.length];
              return (
                <Reveal key={item.title} delay={i * 0.06}>
                  <div className="h-full rounded-3xl border bg-card p-7 transition-shadow hover:shadow-md">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-brand">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section className="dark bg-background pt-16 text-foreground sm:pt-20">
        <div className="bg-grid mask-fade-y absolute inset-0 opacity-40" aria-hidden />
        <Container className="relative">
          <Reveal>
            <SectionHeading eyebrow={t.profiles.eyebrow} title={t.profiles.title} />
          </Reveal>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.profiles.items.map((p, i) => (
              <Reveal key={p} delay={(i % 3) * 0.05}>
                <li className="flex items-center gap-3 rounded-2xl border bg-card/60 px-5 py-4">
                  <CheckCircle2 className="size-4.5 text-brand-glow" />
                  <span className="font-medium">{p}</span>
                </li>
              </Reveal>
            ))}
          </ul>
        </Container>
      </Section>

      <Section id="postuler">
        <Container className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
          <Reveal className="min-w-0 space-y-6">
            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{t.info.heading}</h2>
            <p className="text-pretty text-muted-foreground">{t.info.text}</p>
            <div className="flex gap-3 rounded-2xl border border-brand/20 bg-accent/50 p-4 text-sm">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" />
              <p>{t.info.commitment}</p>
            </div>
            <dl className="divide-y rounded-2xl border bg-card">
              {[
                { icon: MapPin, label: t.info.office, value: localized(settings, "contact_address", locale) },
                { icon: Mail, label: t.info.applications, value: settings.rh_email },
                { icon: Laptop, label: t.info.modes, value: t.info.modesValue },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-4 p-4">
                  <Icon className="size-4.5 text-brand" />
                  <dt className="w-32 shrink-0 text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="hidden items-center gap-3 text-sm text-muted-foreground lg:flex">
              <Building2 className="size-4" /> Yokkute Labs · {localized(settings, "contact_address", locale)}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-3xl border bg-card p-6 shadow-[0_20px_60px_-30px_rgb(6_19_13/0.35)] sm:p-9">
              <h2 className="text-xl font-semibold tracking-tight">{t.form.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.form.subtitle}</p>
              <div className="mt-7">
                <CareersForm locale={locale} t={t.form} cvError={dict.errors.cv} sendingLabel={dict.common.sending} />
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      <CtaBand title={t.cta.title} text={t.cta.text} primary={{ label: t.cta.button, href: `/${locale}/contact` }} />
    </>
  );
}
