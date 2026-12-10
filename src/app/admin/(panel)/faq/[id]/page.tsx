import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { PageHeader } from "@/components/admin/ui";
import { FaqForm } from "../faq-form";

export const metadata: Metadata = { title: "Modifier une question" };

export default async function EditFaqPage({ params }: PageProps<"/admin/faq/[id]">) {
  await guard("EDITOR");
  const { id } = await params;
  const faq = await db.faq.findUnique({ where: { id } });
  if (!faq) notFound();
  return (
    <>
      <PageHeader title="Modifier la question" description={faq.questionFr} back={{ href: "/admin/faq", label: "FAQ" }} />
      <FaqForm faq={faq} />
    </>
  );
}
