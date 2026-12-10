import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Container, Section } from "@/components/site/section";
import { FaqList } from "@/components/site/faq-list";
import { ButtonLink } from "@/components/shared/button-link";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getFaqs } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).faq;
  return { title: t.metaTitle, description: t.text, alternates: { canonical: `/${locale}/faq` } };
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale).faq;
  const faqs = await getFaqs(locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} text={t.text} />
      <Section>
        <Container className="max-w-3xl">
          <FaqList items={faqs} searchLabel={t.search} emptyLabel={t.noResults} />
          <div className="mt-12 flex flex-col items-center gap-4 rounded-3xl border bg-muted/50 p-8 text-center">
            <MessageCircle className="size-6 text-brand" />
            <p className="text-lg font-medium">{t.closing}</p>
            <ButtonLink href={`/${locale}/contact`} className="h-10 rounded-xl px-5">
              {t.button}
            </ButtonLink>
          </div>
        </Container>
      </Section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
