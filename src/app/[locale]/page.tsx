import { notFound } from "next/navigation";
import { HomeHero } from "@/components/site/home-hero";
import { LogoMarquee } from "@/components/site/logo-marquee";
import { Difference } from "@/components/site/difference";
import { Roadmap } from "@/components/site/roadmap";
import { ServicesBento } from "@/components/site/services-bento";
import { PartnersSection } from "@/components/site/partners-section";
import { CtaBand } from "@/components/site/cta-band";
import { FieldMosaic } from "@/components/site/field-mosaic";
import { PainPoints } from "@/components/site/pain-points";
import { ServiceFinder } from "@/components/site/service-finder";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/i18n/config";
import { getPartners, getServices } from "@/lib/content";
import { getSettings, localized, localizeHref } from "@/lib/settings";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [settings, services, partners] = await Promise.all([getSettings(), getServices(locale), getPartners(locale)]);
  const href = (path: string) => `/${locale}${path}`;
  const showPartners = settings.partners_section_enabled === "1";

  return (
    <>
      <HomeHero
        t={t.home.hero}
        title={localized(settings, "home_hero_title", locale)}
        subtitle={localized(settings, "home_hero_sub", locale)}
        primary={{
          label: localized(settings, "home_primary_cta_label", locale),
          href: localizeHref(settings.home_primary_cta_url, locale),
        }}
        secondary={{
          label: localized(settings, "home_secondary_cta_label", locale),
          href: localizeHref(settings.home_secondary_cta_url, locale),
        }}
      />
      {showPartners && <LogoMarquee partners={partners} label={t.home.trust} />}
      <Difference t={t.home.difference} ctaHref={href("/contact")} ctaLabel={t.home.roadmap.auditButton} />
      <PainPoints t={t.home.painPoints} services={services} locale={locale} />
      <Roadmap approach={t.home.approach} roadmap={t.home.roadmap} contactHref={href("/contact")} servicesHref={href("/services")} />
      <ServicesBento t={t.home.servicesBento} services={services} servicesHref={href("/services")} learnMore={t.common.learnMore} />
      <ServiceFinder
        t={t.home.finder}
        locale={locale}
        services={services.map(({ slug, title, icon, description }) => ({ slug, title, icon, description }))}
      />
      <FieldMosaic t={t.home.field} />
      {showPartners && (
        <PartnersSection
          t={t.home.partners}
          kinds={t.partners.kinds}
          featuredLabel={t.partners.featured}
          partners={partners}
          partnersHref={href("/partenaires")}
          contactHref={`${href("/contact")}?besoin=partenariat`}
          visitLabel={t.common.visitWebsite}
        />
      )}
      <CtaBand
        eyebrow={t.home.finalCta.eyebrow}
        title={t.home.finalCta.title}
        text={t.home.finalCta.text}
        primary={{ label: t.home.finalCta.primary, href: href("/contact") }}
        secondary={{ label: t.home.finalCta.secondary, href: href("/services") }}
      />
    </>
  );
}
