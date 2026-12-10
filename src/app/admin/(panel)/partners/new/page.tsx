import type { Metadata } from "next";
import { guard } from "@/lib/admin/action";
import { PageHeader } from "@/components/admin/ui";
import { PartnerForm } from "../partner-form";

export const metadata: Metadata = { title: "Nouveau partenaire" };

export default async function NewPartnerPage() {
  await guard("EDITOR");
  return (
    <>
      <PageHeader title="Nouveau partenaire" back={{ href: "/admin/partners", label: "Partenaires" }} />
      <PartnerForm />
    </>
  );
}
