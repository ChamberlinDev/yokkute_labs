"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowRight, Info } from "lucide-react";
import { DynamicIcon } from "@/components/shared/icon";
import { ButtonLink } from "@/components/shared/button-link";
import { Container, Eyebrow } from "@/components/site/section";
import type { Dictionary } from "@/lib/i18n";

/** Les 7 étapes, avec une ligne de progression liée au défilement. */
export function Roadmap({
  approach,
  roadmap,
  contactHref,
  servicesHref,
}: {
  approach: Dictionary["home"]["approach"];
  roadmap: Dictionary["home"]["roadmap"];
  contactHref: string;
  servicesHref: string;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="approche" className="relative scroll-mt-20 overflow-hidden bg-muted/50 py-20 sm:py-28">
      <div className="bg-dots mask-fade-y absolute inset-0 opacity-60" aria-hidden />
      <Container className="relative grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>{approach.eyebrow}</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {approach.title} <span className="text-gradient-brand">{approach.titleAccent}</span>
          </h2>
          <p className="mt-5 text-pretty text-muted-foreground sm:text-lg">{approach.description}</p>
          <div className="mt-8 flex items-start gap-3 rounded-2xl border bg-background p-4 text-sm shadow-xs">
            <Info className="mt-0.5 size-4 shrink-0 text-brand" />
            <p>{approach.note}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={contactHref} size="lg" className="h-11 rounded-xl px-5">
              {approach.button}
            </ButtonLink>
            <ButtonLink href={servicesHref} variant="outline" size="lg" className="h-11 rounded-xl px-5">
              {roadmap.servicesButton}
            </ButtonLink>
          </div>
        </div>

        <div>
          <Eyebrow>{roadmap.eyebrow}</Eyebrow>
          <p className="mt-3 text-xl font-semibold tracking-tight">{roadmap.title}</p>
          <p className="mt-2 text-sm text-muted-foreground">{roadmap.description}</p>
          <ol ref={ref} className="relative mt-10">
            <div className="absolute top-2 bottom-2 left-[19px] w-px bg-border" aria-hidden />
            <motion.div
              className="absolute top-2 bottom-2 left-[19px] w-px origin-top bg-gradient-to-b from-brand-glow to-brand"
              style={{ scaleY: progress }}
              aria-hidden
            />
            {roadmap.steps.map((step, i) => (
              <li key={step.title} className="group relative pb-8 pl-16 last:pb-0">
                <span className="absolute top-0 left-0 flex size-10 items-center justify-center rounded-xl border bg-background text-brand shadow-sm transition-all group-hover:scale-105 group-hover:border-brand/40 group-hover:shadow-[0_0_0_4px_rgb(15_157_104/0.1)]">
                  <DynamicIcon name={step.icon} className="size-4.5" />
                </span>
                <div className="rounded-2xl border bg-background p-5 shadow-xs transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold tracking-tight">{step.title}</h3>
                    <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}/07</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                  <Link
                    href={contactHref}
                    className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
                  >
                    {step.cta}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
