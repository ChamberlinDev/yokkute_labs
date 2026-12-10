"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import { DynamicIcon } from "@/components/shared/icon";
import { ButtonLink } from "@/components/shared/button-link";
import { Container, Section, SectionHeading } from "@/components/site/section";
import type { Dictionary } from "@/lib/i18n";
import { fmt } from "@/lib/format";
import { cn } from "@/lib/utils";

type FinderService = { slug: string; title: string; icon: string; description: string };

const AUDIT = "audit-numerique";

/** Mini-questionnaire d'orientation : deux questions → un point de départ recommandé. */
export function ServiceFinder({
  t,
  services,
  locale,
}: {
  t: Dictionary["home"]["finder"];
  services: FinderService[];
  locale: string;
}) {
  const [answers, setAnswers] = useState<string[]>([]);
  const reduce = useReducedMotion();
  const total = t.questions.length;
  const step = answers.length;
  const done = step >= total;

  const bySlug = (slug: string) => services.find((s) => s.slug === slug);
  const target = done ? bySlug(answers[0]) : undefined;
  // Au démarrage, l'audit passe en premier (sauf si le service visé est déjà l'audit).
  const audit = done && answers[1] === "start" ? bySlug(AUDIT) : undefined;
  const first = audit ?? target;

  const choose = (value: string) => setAnswers((prev) => [...prev, value]);
  const motionProps = reduce
    ? {}
    : { initial: { opacity: 0, x: 16 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -16 }, transition: { duration: 0.25 } };

  return (
    <Section className="bg-muted/40">
      <Container className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="min-w-0">
          <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.text} />
          <Link
            href={`/${locale}/contact?besoin=orientation`}
            className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {t.note}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="dark relative isolate min-h-[26rem] min-w-0 overflow-hidden rounded-3xl border bg-background p-6 text-foreground shadow-xl sm:p-8">
          <div className="absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-brand/30 blur-[90px]" aria-hidden />
          <div className="mb-6 flex items-center gap-2" aria-hidden>
            {Array.from({ length: total + 1 }, (_, i) => (
              <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i <= step ? "bg-brand-glow" : "bg-muted")} />
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {!done ? (
              <motion.fieldset key={step} {...motionProps}>
                <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                  {fmt(t.step, { current: String(step + 1), total: String(total) })}
                </p>
                <legend className="sr-only">{t.questions[step].label}</legend>
                <p className="mt-2 text-xl font-semibold tracking-tight" aria-hidden>
                  {t.questions[step].label}
                </p>
                <div className="mt-5 grid gap-2 sm:grid-cols-2">
                  {t.questions[step].options
                    .filter((o) => step > 0 || bySlug(o.value))
                    .map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => choose(o.value)}
                        className="group flex items-center justify-between gap-3 rounded-xl border bg-card/60 px-4 py-3 text-left text-sm font-medium transition-colors hover:border-brand-glow/50 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {o.label}
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand-glow" />
                      </button>
                    ))}
                </div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setAnswers((prev) => prev.slice(0, -1))}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="size-4" />
                    {t.back}
                  </button>
                )}
              </motion.fieldset>
            ) : (
              <motion.div key="result" {...motionProps} aria-live="polite">
                <p className="font-mono text-xs tracking-wider text-brand-glow uppercase">{t.resultEyebrow}</p>
                <p className="mt-3 text-sm text-muted-foreground">{audit ? t.startWithAudit : t.directStart}</p>
                <ol className="mt-3 grid gap-2">
                  {[audit, target]
                    .filter((s, i, arr): s is FinderService => !!s && arr.findIndex((x) => x?.slug === s.slug) === i)
                    .map((s, i) => (
                      <li key={s.slug} className={cn("flex gap-3 rounded-xl border p-4", i === 0 ? "border-brand-glow/40 bg-accent/30" : "bg-card/60")}>
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/20 text-brand-glow">
                          <DynamicIcon name={s.icon} className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold tracking-tight">{s.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                        </div>
                      </li>
                    ))}
                </ol>
                {audit && (
                  <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-glow" />
                    {t.auditReason}
                  </p>
                )}
                {first && (
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                    <ButtonLink href={`/${locale}/contact?service=${first.slug}`} className="h-11 rounded-xl px-5">
                      {t.talk}
                      <ArrowRight />
                    </ButtonLink>
                    <ButtonLink href={`/${locale}/services#${(target ?? first).slug}`} variant="outline" className="h-11 rounded-xl px-5">
                      {t.seeService}
                    </ButtonLink>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setAnswers([])}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-3.5" />
                  {t.restart}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </Section>
  );
}
