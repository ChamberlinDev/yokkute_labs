import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Compass, Eye, Users } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Container, Eyebrow, Section, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { StatStrip } from "@/components/site/stat-strip";
import { TeamGrid } from "@/components/site/team-grid";
import { CtaBand } from "@/components/site/cta-band";
import { LogoMarquee } from "@/components/site/logo-marquee";
import { ButtonLink } from "@/components/shared/button-link";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getPartners, getTeam } from "@/lib/content";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/[locale]/a-propos">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).about;
  return { title: t.metaTitle, description: t.header.text, alternates: { canonical: `/${locale}/a-propos` } };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/a-propos">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.about;
  const [team, partners, settings] = await Promise.all([getTeam(locale), getPartners(locale), getSettings()]);
  const contact = `/${locale}/contact`;

  return (
    <>
      <PageHero eyebrow={t.header.eyebrow} title={t.header.title} text={t.header.text} />

      {/* Identité */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Eyebrow>{t.identity.eyebrow}</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{t.identity.title}</h2>
            <div className="mt-6 space-y-4 text-pretty text-muted-foreground sm:text-lg">
              {t.identity.paragraphs.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
            <StatStrip stats={t.identity.stats} className="mt-8" />
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="absolute -inset-3 -z-10 rounded-[2rem] sm:-inset-6 bg-gradient-to-tr from-brand/20 via-transparent to-brand-teal/20 blur-2xl" aria-hidden />
            <div className="grid grid-cols-5 gap-4">
              <div className="relative col-span-3 aspect-[3/4] overflow-hidden rounded-3xl border">
                <Image src="/images/team-meeting.jpg" alt="" fill sizes="(min-width: 1024px) 30vw, 60vw" className="object-cover" />
              </div>
              <div className="col-span-2 flex flex-col gap-4 pt-12">
                <div className="relative aspect-square overflow-hidden rounded-3xl border">
                  <Image src="/images/dakar-street.jpg" alt="" fill sizes="20vw" className="object-cover" />
                </div>
                <div className="dark flex flex-1 flex-col justify-end rounded-3xl border bg-background p-5 text-foreground">
                  <p className="font-mono text-xs text-brand-glow">« Yokkute »</p>
                  <p className="mt-2 text-sm leading-snug text-muted-foreground">
                    {locale === "fr" ? "l'effort, l'élan, la progression." : "effort, momentum, progress."}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Bandeau CTA */}
      <Container>
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border bg-accent/50 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-lg font-semibold tracking-tight">{t.stripCta.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t.stripCta.text}</p>
            </div>
            <ButtonLink href={contact} className="group h-10 shrink-0 rounded-xl px-4">
              {t.stripCta.button} <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
          </div>
        </Reveal>
      </Container>

      {/* Vision & mission */}
      <Section>
        <Container className="grid gap-5 md:grid-cols-2">
          {[
            { icon: Eye, block: t.vision, body: [t.vision.text, t.vision.closing] },
            { icon: Compass, block: t.mission, body: [t.mission.text, t.mission.closing] },
          ].map(({ icon: Icon, block, body }, i) => (
            <Reveal key={block.eyebrow} delay={i * 0.08}>
              <article className="relative h-full overflow-hidden rounded-3xl border bg-card p-7 sm:p-9">
                <div className="bg-dots absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom_left,#000,transparent_60%)]" aria-hidden />
                <span className="relative flex size-11 items-center justify-center rounded-2xl bg-brand text-white shadow-[0_8px_24px_-8px_rgb(15_157_104/0.8)]">
                  <Icon className="size-5" />
                </span>
                <div className="relative">
                  <Eyebrow className="mt-6">{block.eyebrow}</Eyebrow>
                  <h3 className="mt-3 text-2xl font-semibold tracking-tight text-balance">{block.title}</h3>
                  {body.map((p) => (
                    <p key={p.slice(0, 20)} className="mt-4 text-pretty text-muted-foreground">
                      {p}
                    </p>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </Container>
      </Section>

      {/* Pourquoi nous */}
      <Section className="dark bg-background text-foreground">
        <div className="bg-grid mask-fade-y absolute inset-0 opacity-50" aria-hidden />
        <Container className="relative">
          <Reveal>
            <SectionHeading eyebrow={t.why.eyebrow} title={t.why.title} />
          </Reveal>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {t.why.items.map((item, i) => (
              <Reveal key={item.title} delay={(i % 3) * 0.05} className="h-full">
                <div className="group h-full bg-background p-7 transition-colors hover:bg-card">
                  <span className="font-mono text-xs text-brand-glow">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Équipe */}
      <Section id="equipe">
        <Container>
          <Reveal>
            <SectionHeading eyebrow={t.team.eyebrow} title={t.team.title} description={t.team.text} />
          </Reveal>
          <div className="mt-12">
            {team.length > 0 ? (
              <TeamGrid members={team} t={t.team} />
            ) : (
              <div className="flex flex-col items-center rounded-3xl border border-dashed p-12 text-center text-muted-foreground">
                <Users className="size-8" />
                <p className="mt-3">{t.team.empty}</p>
              </div>
            )}
          </div>
        </Container>
      </Section>

      {settings.partners_section_enabled === "1" && <LogoMarquee partners={partners} label={dict.home.trust} />}

      <CtaBand title={t.finalCta.title} text={t.finalCta.text} primary={{ label: t.finalCta.button, href: contact }} />
    </>
  );
}
