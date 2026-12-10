import type { Metadata } from "next";
import Link from "next/link";
import { Link2, Plus, Users } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { mediaUrl } from "@/lib/storage";
import { initials } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { RowActions, VisibilitySwitch } from "@/components/admin/row-actions";

export const metadata: Metadata = { title: "Équipe" };

export default async function TeamPage() {
  await guard("EDITOR");
  const members = await db.teamMember.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const newButton = (
    <Link href="/admin/team/new" className={buttonVariants()}>
      <Plus /> Ajouter un membre
    </Link>
  );

  return (
    <>
      <PageHeader title="Équipe" description="Les membres affichés sur la page À propos, dans cet ordre." actions={newButton} />
      {members.length === 0 ? (
        <EmptyState icon={Users} title="Aucun membre" description="Présentez les personnes derrière Yokkute Labs." action={newButton} />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card shadow-xs">
          {members.map((m, i) => {
            const photo = mediaUrl(m.imageKey);
            return (
              <li key={m.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" className="size-11 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                    {initials(m.name)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/team/${m.id}`} className="font-medium hover:underline">
                    {m.name}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {m.roleFr}
                    {m.linkedinUrl && <Link2 className="size-3" aria-label="LinkedIn renseigné" />}
                    {!m.isActive && <Pill tone="muted">Masqué</Pill>}
                  </div>
                </div>
                <VisibilitySwitch entity="team" id={m.id} value={m.isActive} label={`Afficher ${m.name}`} />
                <RowActions
                  entity="team"
                  id={m.id}
                  label={m.name}
                  editHref={`/admin/team/${m.id}`}
                  isFirst={i === 0}
                  isLast={i === members.length - 1}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
