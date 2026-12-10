import { ArrowRight, ArrowDown } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { ButtonLink } from "@/components/shared/button-link";
import type { Dictionary } from "@/lib/i18n";

type Step = { tag: string; title: string; text: string };

function StepList({ label, steps, offset }: { label: string; steps: Step[]; offset: number }) {
  return (
    <div className="rounded-3xl border bg-card p-2 shadow-xs">
      <p className="px-4 pt-3 pb-2 font-mono text-xs tracking-wider text-muted-foreground uppercase">{label}</p>
      <ol className="grid gap-2">
        {steps.map((step, i) => (
          <li key={step.title} className="group relative flex gap-4 rounded-2xl p-4 transition-colors hover:bg-muted/70">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border bg-background font-mono text-xs font-semibold text-brand shadow-xs transition-colors group-hover:border-brand/30 group-hover:bg-accent">
              {String(offset + i + 1).padStart(2, "0")}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold tracking-tight">{step.title}</h3>
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">{step.tag}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Difference({ t, ctaHref, ctaLabel }: { t: Dictionary["home"]["difference"]; ctaHref: string; ctaLabel: string }) {
  return (
    <Section>
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <SectionHeading eyebrow={t.eyebrow} title={t.title} accent={t.titleAccent} description={t.description} />
          </Reveal>
          <Reveal delay={0.1}>
            <ButtonLink href={ctaHref} size="lg" className="group mt-8 h-11 rounded-xl px-5">
              {ctaLabel}
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
          </Reveal>
        </div>
        <div className="grid gap-4">
          <Reveal>
            <StepList label={t.approachLabel} steps={t.approach} offset={0} />
          </Reveal>
          <div className="flex justify-center text-muted-foreground" aria-hidden>
            <ArrowDown className="size-4" />
          </div>
          <Reveal>
            <StepList label={t.engagementLabel} steps={t.engagement} offset={t.approach.length} />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
