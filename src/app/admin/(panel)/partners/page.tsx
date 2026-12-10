import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Handshake, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { getSettings } from "@/lib/settings";
import { mediaUrl } from "@/lib/storage";
import { PARTNER_KIND_LABELS } from "@/lib/admin/labels";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { FeaturedButton, RowActions, VisibilitySwitch } from "@/components/admin/row-actions";

export const metadata: Metadata = { title: "Partenaires" };

export default async function PartnersPage() {
  await guard("EDITOR");
  const [partners, settings] = await Promise.all([
    db.partner.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
    getSettings(),
  ]);
  const newButton = (
    <Link href="/admin/partners/new" className={buttonVariants()}>
      <Plus /> Nouveau partenaire
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Partenaires & références"
        description="Logos affichés dans le bandeau défilant, la section Partenaires de l'accueil et la page dédiée. L'étoile met un partenaire en avant."
        actions={newButton}
      />
      {settings.partners_section_enabled !== "1" && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-800 dark:text-amber-200">
          La section Partenaires est actuellement masquée sur le site.{" "}
          <Link href="/admin/settings" className="font-medium underline">
            L&apos;activer dans les paramètres
          </Link>
        </div>
      )}
      {partners.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="Aucun partenaire pour l'instant"
          description="Ajoutez vos partenaires, clients et institutions : ils apparaîtront automatiquement sur le site."
          action={newButton}
        />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card shadow-xs">
          {partners.map((p, i) => {
            const logo = mediaUrl(p.logoKey);
            return (
              <li key={p.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
                <span className="flex h-11 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white p-1.5">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="truncate text-[10px] font-semibold text-neutral-500">{p.name}</span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/partners/${p.id}`} className="font-medium hover:underline">
                    {p.name}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Pill tone="neutral">{PARTNER_KIND_LABELS[p.kind]}</Pill>
                    {p.websiteUrl && (
                      <a href={p.websiteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
                        {new URL(p.websiteUrl).hostname.replace(/^www\./, "")} <ExternalLink className="size-3" />
                      </a>
                    )}
                    {!p.logoKey && <Pill tone="warning">Logo manquant</Pill>}
                  </div>
                </div>
                <VisibilitySwitch entity="partner" id={p.id} value={p.isActive} label={`Afficher ${p.name}`} />
                <RowActions
                  entity="partner"
                  id={p.id}
                  label={p.name}
                  editHref={`/admin/partners/${p.id}`}
                  isFirst={i === 0}
                  isLast={i === partners.length - 1}
                  extra={<FeaturedButton id={p.id} value={p.isFeatured} />}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
