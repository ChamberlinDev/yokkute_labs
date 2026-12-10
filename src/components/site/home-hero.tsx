import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/shared/button-link";
import { Container } from "@/components/site/section";
import { DiagnosticCard } from "@/components/site/diagnostic-card";
import { Reveal } from "@/components/site/reveal";
import type { Dictionary } from "@/lib/i18n";

export function HomeHero({
  t,
  title,
  subtitle,
  primary,
  secondary,
}: {
  t: Dictionary["home"]["hero"];
  title: string;
  subtitle: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}) {
  const lines = title.split("\n").filter(Boolean);
  const accent = lines.length > 1 ? lines.pop() : null;

  return (
    <section className="dark relative isolate overflow-hidden bg-background pt-36 pb-20 text-foreground sm:pt-44 lg:pb-28">
      {/* Décor : grille, halos, faisceau */}
      <div className="bg-grid mask-radial absolute inset-0 -z-10 opacity-70" aria-hidden />
      <div className="absolute top-[-20%] left-1/2 -z-10 h-[42rem] w-[70rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(34_195_138/0.28),transparent)]" aria-hidden />
      <div className="absolute right-[-10%] bottom-[-30%] -z-10 h-[30rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(8_72_99/0.55),transparent)]" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-brand-glow/50 to-transparent" aria-hidden />

      <Container className="grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Reveal>
            <h1 className="text-4xl leading-[1.05] font-semibold tracking-tighter text-balance sm:text-6xl lg:text-[3.75rem]">
              {lines.join(" ")}
              {accent && (
                <>
                  <br className="hidden sm:block" /> <span className="text-gradient-brand">{accent}</span>
                </>
              )}
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{subtitle}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={primary.href} size="lg" className="group h-12 rounded-xl px-6 text-[15px] shadow-[0_0_0_1px_rgb(34_195_138/0.4),0_8px_30px_-6px_rgb(34_195_138/0.6)]">
                {primary.label}
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href={secondary.href} variant="outline" size="lg" className="h-12 rounded-xl px-6 text-[15px]">
                {secondary.label}
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <dl className="mt-14 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-4">
              {t.stats.map((stat) => (
                <div key={stat.label} className="bg-background/80 px-4 py-4">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-2xl font-semibold tracking-tight">{stat.value}</dd>
                  <dd className="mt-1 text-xs leading-snug text-muted-foreground">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={0.2} y={30} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -inset-8 -z-10 rounded-[2rem] bg-brand-glow/10 blur-3xl" aria-hidden />
          <DiagnosticCard t={t.terminal} />
        </Reveal>
      </Container>
    </section>
  );
}
