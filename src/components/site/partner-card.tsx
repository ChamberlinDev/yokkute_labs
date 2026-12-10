import { ArrowUpRight, Star } from "lucide-react";
import { PartnerLogo } from "@/components/site/partner-logo";
import type { PublicPartner } from "@/lib/content";
import { cn } from "@/lib/utils";

export function PartnerCard({
  partner,
  kindLabel,
  featuredLabel,
  className,
}: {
  partner: PublicPartner;
  kindLabel: string;
  featuredLabel: string;
  className?: string;
}) {
  const Wrapper = partner.websiteUrl ? "a" : "div";
  return (
    <Wrapper
      {...(partner.websiteUrl ? { href: partner.websiteUrl, target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "group relative flex h-full flex-col rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md",
        className,
      )}
    >
      <div className="flex h-24 items-center justify-center rounded-xl border border-dashed bg-muted/40 px-4 transition-colors group-hover:bg-accent/50">
        <PartnerLogo name={partner.name} logo={partner.logo} className="text-foreground/80" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-semibold tracking-tight">{partner.name}</p>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground uppercase">{kindLabel}</p>
        </div>
        {partner.websiteUrl && (
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
        )}
      </div>
      {partner.description && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{partner.description}</p>}
      {partner.isFeatured && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10px] font-medium text-white">
          <Star className="size-2.5 fill-current" /> {featuredLabel}
        </span>
      )}
    </Wrapper>
  );
}

/** Grande carte « vitrine » pour un partenaire clé : logo en grand, description complète, lien vers son site. */
export function PartnerShowcase({
  partner,
  kindLabel,
  featuredLabel,
  visitLabel,
}: {
  partner: PublicPartner;
  kindLabel: string;
  featuredLabel: string;
  visitLabel: string;
}) {
  return (
    <article className="group grid overflow-hidden rounded-3xl border bg-card shadow-xs transition-shadow hover:shadow-lg md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="relative flex min-h-48 items-center justify-center bg-muted/50 p-10">
        <div className="bg-grid mask-radial absolute inset-0 opacity-50" aria-hidden />
        <PartnerLogo name={partner.name} logo={partner.logo} className="relative h-16 max-w-[280px] text-foreground" />
      </div>
      <div className="flex flex-col justify-center gap-4 p-8 sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase">{kindLabel}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium text-white">
            <Star className="size-2.5 fill-current" /> {featuredLabel}
          </span>
        </div>
        <h3 className="text-2xl font-semibold tracking-tight">{partner.name}</h3>
        {partner.description && <p className="leading-relaxed text-pretty text-muted-foreground">{partner.description}</p>}
        {partner.websiteUrl && (
          <a
            href={partner.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand hover:underline"
          >
            {visitLabel} · {partner.websiteUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </article>
  );
}
