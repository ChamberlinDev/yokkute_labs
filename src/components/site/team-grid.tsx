"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LinkedinIcon } from "@/components/shared/social-icons";
import type { PublicTeamMember } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";
import { fmt, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Équipe sur une seule ligne, défilement horizontal avec flèches de chaque côté
 * (et au doigt / trackpad grâce au scroll-snap natif).
 */
export function TeamGrid({ members, t }: { members: PublicTeamMember[]; t: Dictionary["about"]["team"] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const arrow =
    "absolute top-[42%] z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/30 transition-all hover:scale-105 hover:bg-brand/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-0 sm:size-14";

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={t.carousel}>
      <button type="button" onClick={() => scroll(-1)} disabled={edges.start} aria-label={t.previous} className={cn(arrow, "left-0 sm:-left-5 xl:-left-7")}>
        <ChevronLeft className="size-6" />
      </button>
      <button type="button" onClick={() => scroll(1)} disabled={edges.end} aria-label={t.next} className={cn(arrow, "right-0 sm:-right-5 xl:-right-7")}>
        <ChevronRight className="size-6" />
      </button>

      <ul
        ref={track}
        className="-mx-2 flex snap-x snap-mandatory scroll-px-2 gap-6 overflow-x-auto scroll-smooth px-2 pt-2 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") scroll(1);
          if (e.key === "ArrowLeft") scroll(-1);
        }}
      >
        {members.map((m, i) => (
          <li
            key={m.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${members.length}`}
            className="group relative aspect-[4/5] w-[82%] shrink-0 snap-start overflow-hidden rounded-3xl bg-muted shadow-md sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
          >
            {m.image ? (
              <Image
                src={m.image}
                alt={m.name}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 82vw"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                unoptimized
              />
            ) : (
              <div className="flex size-full items-center justify-center text-5xl font-semibold text-muted-foreground">{initials(m.name)}</div>
            )}

            <div className="absolute inset-x-3 bottom-3 flex h-[5.75rem] items-start justify-between gap-3 rounded-2xl bg-white/95 px-5 py-4 text-neutral-900 shadow-lg backdrop-blur">
              <div className="min-w-0">
                <p className="line-clamp-1 text-lg leading-snug font-bold tracking-tight">{m.name}</p>
                <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-neutral-500" title={m.role}>{m.role.split("|").map((part) => part.trim()).filter(Boolean).join(" | ")}</p>
              </div>
              {m.linkedinUrl && (
                <a
                  href={m.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={fmt(t.linkedin, { name: m.name })}
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[#0a66c2] transition-colors hover:bg-[#0a66c2] hover:text-white focus-visible:ring-2 focus-visible:ring-[#0a66c2] focus-visible:outline-none"
                >
                  <LinkedinIcon className="size-6" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
