import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { mediaUrl } from "@/lib/storage";
import { PageHeader } from "@/components/admin/ui";
import { ServiceForm } from "../service-form";

export const metadata: Metadata = { title: "Modifier un service" };

export default async function EditServicePage({ params }: PageProps<"/admin/services/[id]">) {
  await guard("EDITOR");
  const { id } = await params;
  const service = await db.service.findUnique({ where: { id } });
  if (!service) notFound();
  return (
    <>
      <PageHeader
        title={service.titleFr}
        description={`Dernière modification le ${service.updatedAt.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })}`}
        back={{ href: "/admin/services", label: "Services" }}
      />
      <ServiceForm service={service} imageUrl={mediaUrl(service.imageKey)} />
    </>
  );
}
