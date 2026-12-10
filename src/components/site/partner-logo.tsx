import { cn } from "@/lib/utils";

/** Logo d'un partenaire ; à défaut de logo, affiche son nom en mot-symbole. */
export function PartnerLogo({
  name,
  logo,
  className,
}: {
  name: string;
  logo: string | null;
  className?: string;
}) {
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={name} loading="lazy" className={cn("h-10 w-auto max-w-[170px] object-contain", className)} />;
  }
  return (
    <span className={cn("text-lg font-semibold tracking-tight whitespace-nowrap", className)} title={name}>
      {name}
    </span>
  );
}
