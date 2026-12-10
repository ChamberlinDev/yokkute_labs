import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Container, Section } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { ContactForm } from "@/components/site/contact-form";
import { WhatsappIcon } from "@/components/shared/social-icons";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getSettings, localized, phoneHref, whatsappLink } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).contact;
  return { title: t.metaTitle, description: t.hero.text, alternates: { canonical: `/${locale}/contact` } };
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.contact;
  const settings = await getSettings();

  const channels = [
    { icon: Mail, label: t.info.email, value: settings.contact_email, href: `mailto:${settings.contact_email}` },
    { icon: Phone, label: t.info.phone, value: settings.contact_phone, href: phoneHref(settings) },
    { icon: WhatsappIcon, label: t.info.whatsapp, value: t.info.whatsappHint, href: whatsappLink(settings) },
    { icon: MapPin, label: t.info.address, value: localized(settings, "contact_address", locale) },
  ];

  return (
    <>
      <PageHero eyebrow={t.hero.eyebrow} title={t.hero.title} text={t.hero.text} badges={t.hero.badges} />
      <Section>
        <Container className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <Reveal className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{t.info.heading}</h2>
              <p className="mt-4 text-pretty text-muted-foreground">{t.info.text}</p>
            </div>
            <div className="flex gap-3 rounded-2xl border border-brand/20 bg-accent/50 p-4 text-sm">
              <Clock className="mt-0.5 size-4 shrink-0 text-brand" />
              <p>{t.info.commitment}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {channels.map(({ icon: Icon, label, value, href }) => {
                const content = (
                  <>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                      <Icon className="size-4.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] text-muted-foreground uppercase">{label}</span>
                      <span className="block truncate text-sm font-medium">{value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="group flex items-center gap-3 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="dark relative overflow-hidden rounded-3xl border bg-background p-6 text-foreground">
              <div className="absolute -top-16 -right-16 size-48 rounded-full bg-brand-glow/25 blur-3xl" aria-hidden />
              <span className="relative inline-flex items-center gap-1.5 rounded-full bg-brand-glow/15 px-2.5 py-1 text-xs font-medium text-brand-glow">
                <Sparkles className="size-3" /> {t.orientation.badge}
              </span>
              <p className="relative mt-4 text-lg font-semibold tracking-tight">{t.orientation.title}</p>
              <p className="relative mt-2 text-sm text-muted-foreground">{t.orientation.text}</p>
              <a
                href={whatsappLink(settings, t.orientation.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="relative mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-[#25d366] px-4 text-sm font-semibold text-[#062b16] transition-opacity hover:opacity-90"
              >
                <WhatsappIcon className="size-4.5" /> {t.orientation.whatsapp}
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl border bg-card p-6 shadow-[0_20px_60px_-30px_rgb(6_19_13/0.35)] sm:p-9">
              <h2 className="text-xl font-semibold tracking-tight">{t.form.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.form.subtitle}</p>
              <div className="mt-7">
                <Suspense>
                  <ContactForm locale={locale} t={t.form} sendingLabel={dict.common.sending} />
                </Suspense>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
