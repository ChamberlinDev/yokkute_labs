import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { mediaUrl } from "@/lib/storage";
import { PageHeader } from "@/components/admin/ui";
import { PartnerForm } from "../partner-form";

export const metadata: Metadata = { title: "Modifier un partenaire" };

export default async function EditPartnerPage({ params }: PageProps<"/admin/partners/[id]">) {
  await guard("EDITOR");
  const { id } = await params;
  const partner = await db.partner.findUnique({ where: { id } });
  if (!partner) notFound();
  return (
    <>
      <PageHeader title={partner.name} back={{ href: "/admin/partners", label: "Partenaires" }} />
      <PartnerForm partner={partner} logoUrl={mediaUrl(partner.logoKey)} />
    </>
  );
}
