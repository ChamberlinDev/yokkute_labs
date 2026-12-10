import type { Metadata } from "next";
import { guard } from "@/lib/admin/action";
import { PageHeader } from "@/components/admin/ui";
import { TeamForm } from "../team-form";

export const metadata: Metadata = { title: "Nouveau membre" };

export default async function NewMemberPage() {
  await guard("EDITOR");
  return (
    <>
      <PageHeader title="Nouveau membre" back={{ href: "/admin/team", label: "Équipe" }} />
      <TeamForm />
    </>
  );
}
