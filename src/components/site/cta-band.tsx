import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/shared/button-link";
import { Container, Eyebrow } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";

/** Grand bloc d'appel à l'action sombre, avec grille et halo. */
export function CtaBand({
  eyebrow,
  title,
  text,
  primary,
  secondary,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <Reveal>
          <div className="dark relative isolate overflow-hidden rounded-[2rem] border bg-background px-6 py-16 text-center text-foreground sm:px-16 sm:py-20">
            <div className="bg-grid mask-radial absolute inset-0 -z-10 opacity-80" aria-hidden />
            <div className="absolute top-0 left-1/2 -z-10 h-72 w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-glow/35 blur-[100px]" aria-hidden />
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-brand-glow/70 to-transparent" aria-hidden />
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
            <p className="mx-auto mt-5 max-w-xl text-pretty text-muted-foreground sm:text-lg">{text}</p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={primary.href} size="lg" className="group h-12 rounded-xl px-6 text-[15px]">
                {primary.label}
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
              {secondary && (
                <ButtonLink href={secondary.href} variant="outline" size="lg" className="h-12 rounded-xl px-6 text-[15px]">
                  {secondary.label}
                </ButtonLink>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
