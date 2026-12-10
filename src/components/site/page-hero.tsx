import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Container, Eyebrow } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";

/** En-tête sombre des pages intérieures. */
export function PageHero({
  eyebrow,
  title,
  text,
  badges,
  children,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  badges?: string[];
  children?: ReactNode;
}) {
  return (
    <section className="dark relative isolate overflow-hidden bg-background pt-36 pb-16 text-foreground sm:pt-44 sm:pb-20">
      <div className="bg-grid mask-radial absolute inset-0 -z-10 opacity-70" aria-hidden />
      <div className="absolute top-[-30%] left-1/2 -z-10 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(34_195_138/0.22),transparent)]" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-brand-glow/40 to-transparent" aria-hidden />
      <Container className="max-w-4xl text-center">
        <Reveal>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="mt-5 text-4xl font-semibold tracking-tighter text-balance sm:text-6xl">{title}</h1>
        </Reveal>
        {text && (
          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{text}</p>
          </Reveal>
        )}
        {badges && badges.length > 0 && (
          <Reveal delay={0.15}>
            <ul className="mt-8 flex flex-wrap justify-center gap-2">
              {badges.map((b) => (
                <li key={b} className="inline-flex items-center gap-1.5 rounded-full border bg-card/60 px-3 py-1 text-xs text-muted-foreground sm:text-sm">
                  <Check className="size-3.5 text-brand-glow" /> {b}
                </li>
              ))}
            </ul>
          </Reveal>
        )}
        {children}
      </Container>
    </section>
  );
}
