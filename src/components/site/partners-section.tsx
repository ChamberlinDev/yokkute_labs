import { ArrowRight, Handshake } from "lucide-react";
import { ButtonLink } from "@/components/shared/button-link";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { PartnerCard, PartnerShowcase } from "@/components/site/partner-card";
import { Reveal } from "@/components/site/reveal";
import type { PublicPartner } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

export function PartnersSection({
  t,
  kinds,
  featuredLabel,
  partners,
  partnersHref,
  contactHref,
  visitLabel,
}: {
  t: Dictionary["home"]["partners"];
  kinds: Dictionary["partners"]["kinds"];
  featuredLabel: string;
  partners: PublicPartner[];
  partnersHref: string;
  contactHref: string;
  visitLabel: string;
}) {
  if (partners.length === 0) return null;
  const shown = partners.slice(0, 7);
  // Avec très peu de partenaires, on les met en vitrine plutôt que dans de petites cartes.
  const showcase = partners.length <= 2;
  const becomePartner = (
    <a
      href={contactHref}
      className="group flex h-full min-h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-brand/40 bg-accent/40 p-5 text-center transition-colors hover:bg-accent"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-[0_8px_24px_-8px_rgb(15_157_104/0.8)]">
        <Handshake className="size-5" />
      </span>
      <span className="font-semibold">{t.becomePartner}</span>
      <ArrowRight className="size-4 text-brand transition-transform group-hover:translate-x-0.5" />
    </a>
  );
  return (
    <Section className="border-t">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />
          </Reveal>
          <Reveal delay={0.1}>
            <ButtonLink href={partnersHref} variant="outline" className="group h-10 rounded-xl px-4">
              {t.cta}
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
          </Reveal>
        </div>
        {showcase ? (
          <div className="mt-12 grid gap-4 lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)]">
            <div className="grid gap-4">
              {partners.map((p) => (
                <Reveal key={p.id}>
                  <PartnerShowcase partner={p} kindLabel={kinds[p.kind]} featuredLabel={featuredLabel} visitLabel={visitLabel} />
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1}>{becomePartner}</Reveal>
          </div>
        ) : (
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.05}>
                <PartnerCard partner={p} kindLabel={kinds[p.kind]} featuredLabel={featuredLabel} />
              </Reveal>
            ))}
            <Reveal delay={0.15}>{becomePartner}</Reveal>
          </div>
        )}
      </Container>
    </Section>
  );
}
