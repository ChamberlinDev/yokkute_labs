import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/page-hero";
import { Container, Section } from "@/components/site/section";
import { PartnersExplorer } from "@/components/site/partners-explorer";
import { CtaBand } from "@/components/site/cta-band";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getPartners } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/partenaires">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).partners;
  return { title: t.metaTitle, description: t.hero.text, alternates: { canonical: `/${locale}/partenaires` } };
}

export default async function PartnersPage({ params }: PageProps<"/[locale]/partenaires">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.partners;
  const partners = await getPartners(locale);

  return (
    <>
      <PageHero eyebrow={t.hero.eyebrow} title={t.hero.title} text={t.hero.text} />
      <Section>
        <Container>
          <PartnersExplorer partners={partners} kinds={t.kinds} allLabel={t.all} featuredLabel={t.featured} emptyLabel={t.empty} visitLabel={dict.common.visitWebsite} />
        </Container>
      </Section>
      <CtaBand
        title={t.cta.title}
        text={t.cta.text}
        primary={{ label: t.cta.button, href: `/${locale}/contact?besoin=partenariat` }}
      />
    </>
  );
}
