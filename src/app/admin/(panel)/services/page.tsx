import type { Metadata } from "next";
import Link from "next/link";
import { Layers, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { buttonVariants } from "@/components/ui/button";
import { DynamicIcon } from "@/components/shared/icon";
import { EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { RowActions, VisibilitySwitch } from "@/components/admin/row-actions";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  await guard("EDITOR");
  const services = await db.service.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const newButton = (
    <Link href="/admin/services/new" className={buttonVariants()}>
      <Plus /> Nouveau service
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Services"
        description="Les expertises présentées sur l'accueil, la page Services et le menu. L'ordre ici est l'ordre du site."
        actions={newButton}
      />
      {services.length === 0 ? (
        <EmptyState icon={Layers} title="Aucun service" description="Ajoutez votre première expertise." action={newButton} />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card shadow-xs">
          {services.map((s, i) => (
            <li key={s.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
              <span className="w-5 font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <DynamicIcon name={s.icon} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/services/${s.id}`} className="font-medium hover:underline">
                  {s.titleFr}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-mono">/{s.slug}</span>
                  {!s.titleEn && <Pill tone="warning">Traduction EN manquante</Pill>}
                  {!s.isPublished && <Pill tone="muted">Brouillon</Pill>}
                </div>
              </div>
              <VisibilitySwitch entity="service" id={s.id} value={s.isPublished} label={`Publier ${s.titleFr}`} />
              <RowActions
                entity="service"
                id={s.id}
                label={s.titleFr}
                editHref={`/admin/services/${s.id}`}
                isFirst={i === 0}
                isLast={i === services.length - 1}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
