import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { mediaUrl } from "@/lib/storage";
import { PageHeader } from "@/components/admin/ui";
import { TeamForm } from "../team-form";

export const metadata: Metadata = { title: "Modifier un membre" };

export default async function EditMemberPage({ params }: PageProps<"/admin/team/[id]">) {
  await guard("EDITOR");
  const { id } = await params;
  const member = await db.teamMember.findUnique({ where: { id } });
  if (!member) notFound();
  return (
    <>
      <PageHeader title={member.name} description={member.roleFr} back={{ href: "/admin/team", label: "Équipe" }} />
      <TeamForm member={member} imageUrl={mediaUrl(member.imageKey)} />
    </>
  );
}
