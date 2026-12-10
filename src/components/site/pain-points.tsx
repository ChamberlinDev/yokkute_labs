import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DynamicIcon } from "@/components/shared/icon";
import { Container, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import type { PublicService } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

// Liseré de couleur propre à chaque carte (gamme de la marque).
const ACCENTS = ["bg-brand-glow", "bg-[#2f8fb3]", "bg-brand", "bg-[#7fd8b4]"];

/** Problèmes concrets du quotidien, chacun relié au service qui y répond. */
export function PainPoints({
  t,
  services,
  locale,
}: {
  t: Dictionary["home"]["painPoints"];
  services: PublicService[];
  locale: string;
}) {
  const items = t.items
    .map((item) => ({ ...item, service: services.find((s) => s.slug === item.service) }))
    .filter((item) => item.service);
  if (items.length === 0) return null;

  return (
    <section className="dark relative isolate overflow-hidden bg-background py-20 text-foreground sm:py-28">
      <div className="bg-grid mask-fade-y absolute inset-0 -z-10 opacity-50" aria-hidden />
      <div className="absolute top-0 left-1/4 -z-10 h-80 w-[36rem] -translate-y-1/2 rounded-full bg-brand/25 blur-[120px]" aria-hidden />
      <Container>
        <Reveal>
          <SectionHeading eyebrow={t.eyebrow} title={t.title} accent={t.titleAccent} description={t.description} />
        </Reveal>
        <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06} className="h-full">
              <li className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card/60 p-6 backdrop-blur transition-colors hover:border-brand-glow/40">
                <span className={`absolute inset-x-0 top-0 h-1 ${ACCENTS[i % ACCENTS.length]}`} aria-hidden />
                <h3 className="text-lg font-semibold tracking-tight text-balance">{item.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                <Link
                  href={`/${locale}/services#${item.service!.slug}`}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-glow after:absolute after:inset-0 focus-visible:outline-none"
                >
                  <DynamicIcon name={item.service!.icon} className="size-4" />
                  <span>
                    <span className="sr-only">{t.linkLabel} : </span>
                    {item.service!.title}
                  </span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
