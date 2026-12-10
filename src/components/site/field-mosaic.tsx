import Image from "next/image";
import { CheckCircle2, MapPin } from "lucide-react";
import { Container, Section, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import type { Dictionary } from "@/lib/i18n";

/** Mosaïque photo « sur le terrain ». */
export function FieldMosaic({ t }: { t: Dictionary["home"]["field"] }) {
  return (
    <Section className="pt-0 sm:pt-0">
      <Container>
        <div className="grid items-end gap-8 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow={t.eyebrow} title={t.title} accent={t.titleAccent} />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-pretty text-muted-foreground sm:text-lg">{t.text}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {t.chips.map((c) => (
                <li key={c} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-sm">
                  <CheckCircle2 className="size-3.5 text-brand" /> {c}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="mt-12 grid h-[34rem] grid-cols-4 grid-rows-2 gap-3 sm:h-[38rem] sm:gap-4">
          <Reveal className="relative col-span-4 row-span-1 overflow-hidden rounded-3xl sm:col-span-2 sm:row-span-2">
            <Image src="/images/pair-coding.jpg" alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-black backdrop-blur">
              <MapPin className="size-3.5 text-brand" /> {t.location}
            </span>
          </Reveal>
          <Reveal delay={0.05} className="relative col-span-2 overflow-hidden rounded-3xl">
            <Image src="/images/training.jpg" alt="" fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.1} className="relative col-span-2 overflow-hidden rounded-3xl sm:col-span-1">
            <Image src="/images/dakar-street.jpg" alt="" fill sizes="25vw" className="object-cover" />
          </Reveal>
          <Reveal delay={0.15} className="dark relative col-span-1 hidden overflow-hidden rounded-3xl border bg-background p-5 text-foreground sm:flex sm:flex-col sm:justify-between">
            <div className="bg-grid absolute inset-0 opacity-40" aria-hidden />
            <div className="absolute -right-10 -bottom-10 size-32 rounded-full bg-brand-glow/40 blur-2xl" aria-hidden />
            <p className="relative font-mono text-xs text-brand-glow">Màgg ak yaw !</p>
            <p className="relative text-4xl font-semibold tracking-tight">24 h</p>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
