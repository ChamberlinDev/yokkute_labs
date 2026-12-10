import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/site/section";
import { FacebookIcon, InstagramIcon, LinkedinIcon, WhatsappIcon, XIcon } from "@/components/shared/social-icons";
import { ButtonLink } from "@/components/shared/button-link";
import { CookieSettingsLink } from "@/components/site/cookie-consent";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { localized, phoneHref, whatsappLink, type Settings } from "@/lib/settings";

export function Footer({
  locale,
  t,
  settings,
  services,
  logoUrl,
}: {
  locale: Locale;
  t: Dictionary;
  settings: Settings;
  services: { slug: string; title: string }[];
  logoUrl: string;
}) {
  const href = (path: string) => `/${locale}${path}`;
  const socials = [
    { url: settings.linkedin_url, label: "LinkedIn", Icon: LinkedinIcon },
    { url: settings.facebook_url, label: "Facebook", Icon: FacebookIcon },
    { url: settings.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { url: settings.twitter_url, label: "X", Icon: XIcon },
    { url: whatsappLink(settings), label: "WhatsApp", Icon: WhatsappIcon },
  ].filter((s) => s.url && s.url !== "#");

  const company = [
    { label: t.nav.about, path: "/a-propos" },
    { label: t.nav.partners, path: "/partenaires" },
    { label: t.nav.careers, path: "/rejoindre" },
    { label: t.nav.faq, path: "/faq" },
    { label: t.footer.privacy, path: "/rgpd" },
  ];

  return (
    <footer className="dark relative overflow-hidden bg-background text-foreground">
      <div className="bg-grid mask-fade-y absolute inset-0 opacity-40" aria-hidden />
      <div className="absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand/25 blur-[120px]" aria-hidden />
      <Container className="relative">
        {/* Bandeau d'appel à l'action */}
        <div className="flex flex-col items-start justify-between gap-6 border-b py-14 md:flex-row md:items-center">
          <div>
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.footer.newsletterTitle}</p>
            <p className="mt-2 text-muted-foreground">{t.footer.newsletterText}</p>
          </div>
          <ButtonLink href={href("/contact")} size="lg" className="group h-11 rounded-xl px-5">
            {t.common.freeAudit}
            <ArrowUpRight className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </ButtonLink>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href={href("")} className="inline-flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-white p-1.5">
                <Image src={logoUrl} alt="" width={36} height={36} className="object-contain" unoptimized />
              </span>
              <span>
                <span className="block text-lg font-semibold tracking-tight">Yokkute Labs</span>
                <span className="block font-mono text-xs text-brand-glow">{t.footer.tagline}</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {localized(settings, "footer_text", locale)}
            </p>
          </div>

          <FooterColumn title={t.nav.services} className="md:col-span-3">
            {services.map((s) => (
              <FooterLink key={s.slug} href={`${href("/services")}#${s.slug}`}>
                {s.title}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title={t.footer.company} className="md:col-span-2">
            {company.map((l) => (
              <FooterLink key={l.path} href={href(l.path)}>
                {l.label}
              </FooterLink>
            ))}
          </FooterColumn>

          <FooterColumn title={t.footer.contact} className="md:col-span-3">
            <li>
              <a href={`mailto:${settings.contact_email}`} className="group flex items-start gap-2.5 text-sm text-muted-foreground hover:text-foreground">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-glow" />
                {settings.contact_email}
              </a>
            </li>
            <li>
              <a href={phoneHref(settings)} className="flex items-start gap-2.5 text-sm text-muted-foreground hover:text-foreground">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-glow" />
                {settings.contact_phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-glow" />
              {localized(settings, "contact_address", locale)}
            </li>
            {socials.length > 0 && (
              <li className="flex gap-2 pt-2">
                {socials.map(({ url, label, Icon }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-lg border bg-card/60 text-muted-foreground transition-colors hover:border-brand-glow/40 hover:text-brand-glow"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </li>
            )}
          </FooterColumn>
        </div>

        <div className="flex flex-col gap-3 border-t py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.site_name}. {t.footer.rights}
          </p>
          <div className="flex gap-5">
            <Link href={href("/rgpd")} className="hover:text-foreground">
              {t.footer.privacy}
            </Link>
            <Link href={href("/faq")} className="hover:text-foreground">
              FAQ
            </Link>
            {settings.ga_measurement_id && <CookieSettingsLink label={t.footer.cookies} />}
          </div>
        </div>
      </Container>
      {/* Grand mot-symbole décoratif */}
      <div className="pointer-events-none relative select-none overflow-x-clip pb-[1vw]" aria-hidden>
        <p className="bg-gradient-to-b from-foreground/[0.10] to-foreground/[0.03] bg-clip-text pb-[0.12em] text-center text-[17vw] leading-[1.05] font-bold tracking-tighter text-transparent">
          yokkute
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <p className="font-mono text-xs tracking-wider text-foreground/90 uppercase">{title}</p>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        {children}
      </Link>
    </li>
  );
}
