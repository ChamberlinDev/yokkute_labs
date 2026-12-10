import type { Metadata } from "next";
import { guard } from "@/lib/admin/action";
import { PageHeader } from "@/components/admin/ui";
import { ServiceForm } from "../service-form";

export const metadata: Metadata = { title: "Nouveau service" };

export default async function NewServicePage() {
  await guard("EDITOR");
  return (
    <>
      <PageHeader title="Nouveau service" back={{ href: "/admin/services", label: "Services" }} />
      <ServiceForm />
    </>
  );
}
