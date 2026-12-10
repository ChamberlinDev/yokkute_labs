import { CookieConsent } from "@/components/site/cookie-consent";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontMono, fontSans } from "@/lib/fonts";
import { getDictionary } from "@/lib/i18n";
import { isLocale, locales, type Locale } from "@/lib/i18n/config";
import { getSettings, localized, localizeHref } from "@/lib/settings";
import { getServices } from "@/lib/content";
import { mediaUrl } from "@/lib/storage";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Chatbot } from "@/components/site/chatbot";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

// Le contenu provient de la base : rendu à la requête, avec cache de données invalidé depuis l'admin.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#040a07" },
  ],
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const settings = await getSettings();
  const t = getDictionary(locale);
  const title = localized(settings, "home_meta_title", locale);
  return {
    metadataBase: new URL(process.env.APP_URL ?? "http://localhost:3000"),
    title: { default: title, template: `%s · ${settings.site_name}` },
    description: t.meta.description,
    applicationName: settings.site_name,
    openGraph: {
      type: "website",
      siteName: settings.site_name,
      locale: locale === "fr" ? "fr_SN" : "en_US",
      title,
      description: t.meta.description,
    },
    twitter: { card: "summary_large_image", title, description: t.meta.description },
    alternates: { languages: { fr: "/fr", en: "/en", "x-default": "/fr" } },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = getDictionary(locale);
  const [settings, services] = await Promise.all([getSettings(), getServices(locale)]);
  const logoUrl = mediaUrl(settings.logo_key) ?? "/brand/mark.png";
  const announcement = settings.announcement_enabled === "1" ? localized(settings, "announcement_text", locale) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.site_name,
    url: process.env.APP_URL,
    logo: `${process.env.APP_URL ?? ""}/brand/logo-full.png`,
    email: settings.contact_email,
    telephone: settings.contact_phone,
    address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" },
    sameAs: [settings.linkedin_url, settings.facebook_url, settings.instagram_url, settings.twitter_url].filter(Boolean),
  };

  return (
    <html lang={locale} className={cn(fontSans.variable, fontMono.variable, "antialiased")}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <a
          href="#main"
          className="sr-only z-[100] rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {locale === "fr" ? "Aller au contenu" : "Skip to content"}
        </a>
        <div className="relative">
          <Header
            locale={locale}
            t={t.nav}
            logoUrl={logoUrl}
            siteName={settings.site_name}
            announcement={announcement ? { text: announcement, href: localizeHref(settings.announcement_url, locale) } : null}
            services={services.map((s) => ({ slug: s.slug, title: s.title, badge: s.badge, icon: s.icon, category: s.category }))}
          />
          <main id="main" className="overflow-x-clip">{children}</main>
        </div>
        <Footer locale={locale} t={t} settings={settings} services={services} logoUrl={logoUrl} />
        <Chatbot locale={locale} t={t.chatbot} />
        {settings.ga_measurement_id && (
          <CookieConsent
            measurementId={settings.ga_measurement_id}
            track={process.env.NODE_ENV === "production"}
            t={t.consent}
            privacyHref={`/${locale}/rgpd#cookies`}
          />
        )}
        <Toaster position="bottom-left" richColors />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
