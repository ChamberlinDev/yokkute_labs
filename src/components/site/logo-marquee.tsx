import { PartnerLogo } from "@/components/site/partner-logo";
import type { PublicPartner } from "@/lib/content";

/** Bandeau défilant des logos partenaires (pause au survol). */
export function LogoMarquee({ partners, label }: { partners: PublicPartner[]; label: string }) {
  if (partners.length === 0) return null;
  // Peu de partenaires : logos fixes et centrés plutôt qu'un même logo répété en boucle.
  if (partners.length < 4) {
    return (
      <div className="border-b bg-background py-10">
        <p className="text-center font-mono text-xs tracking-wider text-muted-foreground uppercase">{label}</p>
        <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-16 gap-y-6 px-5">
          {partners.map((p) => (
            <li key={p.id} className="opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0">
              {p.websiteUrl ? (
                <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={p.name}>
                  <PartnerLogo name={p.name} logo={p.logo} className="text-muted-foreground" />
                </a>
              ) : (
                <PartnerLogo name={p.name} logo={p.logo} className="text-muted-foreground" />
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  // On répète la liste pour couvrir la largeur même avec peu de partenaires.
  const base = Array.from({ length: Math.max(1, Math.ceil(8 / partners.length)) }, () => partners).flat();
  return (
    <div className="border-b bg-background py-10">
      <p className="text-center font-mono text-xs tracking-wider text-muted-foreground uppercase">{label}</p>
      <div className="group mask-fade-x relative mt-7 flex overflow-hidden [--marquee-gap:4rem]">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 animate-marquee items-center gap-[var(--marquee-gap)] pr-[var(--marquee-gap)] group-hover:[animation-play-state:paused]"
          >
            {base.map((p, i) => (
              <li key={`${p.id}-${i}`} className="opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0">
                <PartnerLogo name={p.name} logo={p.logo} className="text-muted-foreground" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
