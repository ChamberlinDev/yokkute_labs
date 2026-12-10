import type { Metadata } from "next";
import { guard } from "@/lib/admin/action";
import { PageHeader } from "@/components/admin/ui";
import { FaqForm } from "../faq-form";

export const metadata: Metadata = { title: "Nouvelle question" };

export default async function NewFaqPage() {
  await guard("EDITOR");
  return (
    <>
      <PageHeader title="Nouvelle question" back={{ href: "/admin/faq", label: "FAQ" }} />
      <FaqForm />
    </>
  );
}
