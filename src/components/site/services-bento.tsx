import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DynamicIcon } from "@/components/shared/icon";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { SpotlightCard } from "@/components/site/spotlight-card";
import { Reveal } from "@/components/site/reveal";
import type { PublicService } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ServicesBento({
  t,
  services,
  servicesHref,
  learnMore,
}: {
  t: Dictionary["home"]["servicesBento"];
  services: PublicService[];
  servicesHref: string;
  learnMore: string;
}) {
  if (services.length === 0) return null;
  return (
    <Section>
      <Container>
        <Reveal>
          <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />
        </Reveal>
        <div className="mt-12 grid auto-rows-fr gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => {
            const featured = i === 0;
            const isLast = i === services.length - 1 && i > 0;
            // Comble la dernière ligne de la grille pour éviter les trous.
            const lgCells = services.length + 1;
            const lastSpan = isLast
              ? cn(
                  (services.length - 1) % 2 === 1 && "md:col-span-2",
                  lgCells % 3 === 2 ? "lg:col-span-2" : lgCells % 3 === 1 ? "lg:col-span-3" : "lg:col-span-1",
                )
              : null;
            return (
              <Reveal key={service.id} delay={(i % 3) * 0.05} className={cn(featured && "md:col-span-2", lastSpan)}>
                <SpotlightCard className={cn("h-full", featured && "dark border-brand-glow/20 bg-background text-foreground")}>
                  {featured && <div className="bg-grid mask-radial absolute inset-0 opacity-60" aria-hidden />}
                  {featured && (
                    <div className="absolute -top-24 -right-24 size-72 rounded-full bg-brand-glow/25 blur-3xl" aria-hidden />
                  )}
                  <Link href={`${servicesHref}#${service.slug}`} className="relative flex h-full flex-col p-6 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex size-11 items-center justify-center rounded-2xl border bg-background text-brand shadow-xs dark:text-brand-glow">
                        <DynamicIcon name={service.icon} className="size-5" />
                      </span>
                      <ArrowUpRight className="size-5 text-muted-foreground transition-all group-hover/spot:translate-x-0.5 group-hover/spot:-translate-y-0.5 group-hover/spot:text-foreground" />
                    </div>
                    {service.badge && (
                      <p className="mt-6 font-mono text-[11px] tracking-wide text-brand uppercase dark:text-brand-glow">{service.badge}</p>
                    )}
                    <h3 className={cn("mt-2 font-semibold tracking-tight", featured ? "text-2xl sm:text-3xl" : "text-lg")}>
                      {service.title}
                    </h3>
                    <p className={cn("mt-3 text-sm leading-relaxed text-muted-foreground", !featured && "line-clamp-3")}>
                      {service.description}
                    </p>
                    {service.deliverables.length > 0 && (
                      <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
                        {service.deliverables.slice(0, featured ? 6 : 3).map((d) => (
                          <li key={d} className="rounded-full border bg-background/60 px-2.5 py-1 text-xs text-muted-foreground">
                            {d}
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className="sr-only">{learnMore}</span>
                  </Link>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
