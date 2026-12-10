"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronDown, Compass, Languages, Menu, MessagesSquare, Sparkles, Workflow, X, type LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/shared/button-link";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

export type ServiceCategory = "STRATEGY" | "DIGITAL" | "DATA_AI";
export type NavService = { slug: string; title: string; badge: string | null; icon: string; category: ServiceCategory };

const CATEGORY_ORDER: ServiceCategory[] = ["STRATEGY", "DIGITAL", "DATA_AI"];
const CATEGORY_ICONS: Record<ServiceCategory, LucideIcon> = { STRATEGY: Compass, DIGITAL: Workflow, DATA_AI: Sparkles };

export function Header({
  locale,
  t,
  services,
  logoUrl,
  siteName,
  announcement,
}: {
  locale: Locale;
  t: Dictionary["nav"];
  services: NavService[];
  logoUrl: string;
  siteName: string;
  announcement?: { text: string; href: string } | null;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const categories = CATEGORY_ORDER.filter((c) => services.some((s) => s.category === c));
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | undefined>(categories[0]);
  const current = categories.includes(activeCategory!) ? activeCategory! : categories[0];
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Échap referme le méga-menu, où que soit le focus.
  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setServicesOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [servicesOpen]);

  // Referme le méga-menu à chaque changement de page.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setServicesOpen(false);
  }

  const href = (path: string) => `/${locale}${path}`;
  const otherLocale: Locale = locale === "fr" ? "en" : "fr";
  const switchHref = pathname.replace(/^\/(fr|en)/, `/${otherLocale}`);

  const links = [
    { label: t.about, path: "/a-propos" },
    { label: t.partners, path: "/partenaires" },
    { label: t.careers, path: "/rejoindre" },
    { label: t.faq, path: "/faq" },
  ];
  const isActive = (path: string) => pathname === href(path) || pathname.startsWith(`${href(path)}/`);

  const openMenu = () => {
    clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };
  const closeMenu = () => {
    closeTimer.current = setTimeout(() => setServicesOpen(false), 120);
  };

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 px-3 pt-3 text-foreground sm:px-5", !scrolled && "dark")}>
      {announcement && (
        <div
          className={cn(
            "mx-auto flex max-w-7xl justify-center overflow-hidden transition-all duration-300",
            scrolled ? "max-h-0 opacity-0" : "mb-2 max-h-10 opacity-100",
          )}
        >
          <Link
            href={announcement.href}
            className="group inline-flex items-center gap-2 rounded-full border border-brand/25 bg-background/70 py-1 pr-3 pl-1 text-xs backdrop-blur-md"
          >
            <span className="rounded-full bg-brand px-2 py-0.5 font-mono text-[10px] font-medium text-white uppercase">New</span>
            <span className="text-foreground/80">{announcement.text}</span>
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      )}
      <div
        className={cn(
          "relative mx-auto flex h-14 max-w-7xl items-center gap-4 rounded-2xl border px-3 transition-all duration-300 sm:px-4",
          scrolled
            ? "border-border/70 bg-background/75 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <Link href={href("")} className="flex items-center gap-2.5 rounded-lg pr-2" aria-label={siteName}>
          <Image src={logoUrl} alt="" width={34} height={34} className="size-8.5 object-contain" priority unoptimized />
          <span className="text-[15px] font-semibold tracking-tight">
            Yokkute <span className="font-normal text-muted-foreground">Labs</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          <div className="relative" onMouseEnter={openMenu} onMouseLeave={closeMenu}>
            <button
              type="button"
              aria-expanded={servicesOpen}
              aria-controls="services-menu"
              onClick={() => setServicesOpen((v) => !v)}
              className={cn(
                "inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                (servicesOpen || isActive("/services")) && "text-foreground",
              )}
            >
              {t.services}
              <ChevronDown className={cn("size-3.5 transition-transform", servicesOpen && "rotate-180")} />
            </button>
          </div>
          {links.map((link) => (
            <Link
              key={link.path}
              href={href(link.path)}
              className={cn(
                "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                isActive(link.path) && "text-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Méga-menu Services : catégories à gauche, services de la catégorie survolée à droite. */}
        <AnimatePresence>
          {servicesOpen && (
            <motion.div
              id="services-menu"
              onMouseEnter={openMenu}
              onMouseLeave={closeMenu}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-x-0 top-full mt-2 hidden overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-2xl lg:block"
            >
              <div className="grid min-h-[21rem] grid-cols-[290px_1fr]">
                <div className="border-r p-3" role="tablist" aria-orientation="vertical" aria-label={t.servicesMenuTitle}>
                  {categories.map((c) => {
                    const Icon = CATEGORY_ICONS[c];
                    const selected = c === current;
                    return (
                      <button
                        key={c}
                        type="button"
                        role="tab"
                        id={`services-tab-${c}`}
                        aria-selected={selected}
                        aria-controls="services-panel"
                        onMouseEnter={() => setActiveCategory(c)}
                        onFocus={() => setActiveCategory(c)}
                        onClick={() => setActiveCategory(c)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium whitespace-nowrap transition-colors",
                          selected ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon className={cn("size-4", selected && "text-brand dark:text-brand-glow")} />
                        {t.serviceCategories[c]}
                      </button>
                    );
                  })}
                  <Link
                    href={href("/services")}
                    className="mt-3 flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-brand hover:underline dark:text-brand-glow"
                  >
                    {t.allServices} <ArrowRight className="size-3.5" />
                  </Link>
                </div>

                <div className="flex flex-col p-6" role="tabpanel" id="services-panel" aria-labelledby={`services-tab-${current}`}>
                  <ul className="grid grid-cols-2 gap-x-8 gap-y-1 pb-5">
                    {services
                      .filter((s) => s.category === current)
                      .map((s) => (
                        <li key={s.slug}>
                          <Link href={`${href("/services")}#${s.slug}`} className="group block rounded-xl p-3 transition-colors hover:bg-muted">
                            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
                              {s.title}
                              <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                            </span>
                            {s.badge && <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{s.badge}</span>}
                          </Link>
                        </li>
                      ))}
                  </ul>

                  <div className="mt-auto border-t pt-5">
                    <p className="px-3 font-mono text-xs tracking-wider text-muted-foreground uppercase">{t.startTitle}</p>
                    <ul className="mt-2 grid grid-cols-2 gap-x-8 gap-y-1">
                      <li>
                        <Link href={`${href("/contact")}?service=audit-numerique`} className="block rounded-xl p-3 transition-colors hover:bg-muted">
                          <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
                            {t.startAudit.title}
                            <span className="rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-medium text-brand dark:text-brand-glow">
                              {t.startAudit.pill}
                            </span>
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">{t.startAudit.text}</span>
                        </Link>
                      </li>
                      <li>
                        <Link href={`${href("/contact")}?besoin=orientation`} className="block rounded-xl p-3 transition-colors hover:bg-muted">
                          <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
                            <MessagesSquare className="size-4 text-brand dark:text-brand-glow" />
                            {t.startOrientation.title}
                          </span>
                          <span className="mt-1 block text-sm text-muted-foreground">{t.startOrientation.text}</span>
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="ml-auto flex items-center gap-1.5">
          <Link
            href={switchHref}
            hrefLang={otherLocale}
            className="hidden h-9 items-center gap-1.5 rounded-lg px-2.5 font-mono text-xs font-medium text-muted-foreground uppercase transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            aria-label={t.switchLanguage}
          >
            <Languages className="size-3.5" />
            {otherLocale}
          </Link>
          <ButtonLink href={href("/contact")} variant="ghost" className="hidden h-9 px-3 md:inline-flex">
            {t.contact}
          </ButtonLink>
          <ButtonLink href={href("/contact")} className="group hidden h-9 rounded-lg px-3.5 sm:inline-flex">
            {t.cta}
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </ButtonLink>

          <Sheet>
            <SheetTrigger
              className="inline-flex size-9 items-center justify-center rounded-lg border bg-background lg:hidden"
              aria-label={t.menu}
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-sm gap-0 p-0" showCloseButton={false}>
              <div className="flex h-16 items-center justify-between border-b px-5">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <Image src={logoUrl} alt="" width={28} height={28} className="size-7 object-contain" unoptimized />
                  Yokkute Labs
                </SheetTitle>
                <SheetClose className="inline-flex size-9 items-center justify-center rounded-lg border" aria-label="Fermer">
                  <X className="size-4" />
                </SheetClose>
              </div>
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
                {[{ label: t.home, path: "" }, { label: t.services, path: "/services" }, ...links, { label: t.contact, path: "/contact" }].map(
                  (link) => (
                    <SheetClose
                      key={link.path}
                      nativeButton={false}
                      render={<Link href={href(link.path)} />}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium transition-colors hover:bg-muted",
                        pathname === href(link.path) && "bg-muted",
                      )}
                    >
                      {link.label}
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </SheetClose>
                  ),
                )}
              </nav>
              <div className="flex flex-col gap-2 border-t p-4">
                <ButtonLink href={href("/contact")} size="lg" className="h-11 w-full rounded-xl">
                  {t.cta}
                </ButtonLink>
                <ButtonLink href={switchHref} variant="outline" size="lg" className="h-11 w-full rounded-xl">
                  <Languages /> {t.switchLanguage}
                </ButtonLink>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
