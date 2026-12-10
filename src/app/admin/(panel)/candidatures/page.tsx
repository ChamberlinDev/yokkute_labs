import type { Metadata } from "next";
import { FileUser } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { CANDIDATURE_STATUS, DOMAIN_LABELS, EXPERIENCE_LABELS } from "@/lib/admin/labels";
import { PAGE_SIZE, candidatureStatusCounts, candidatureWhere, parseListParams } from "@/lib/admin/queries";
import { setCandidatureStatus } from "@/lib/admin/request-actions";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { ListToolbar } from "@/components/admin/list-toolbar";
import { Pager } from "@/components/admin/pager";
import { RequestTable } from "@/components/admin/request-table";

export const metadata: Metadata = { title: "Candidatures" };

export default async function CandidaturesPage({ searchParams }: PageProps<"/admin/candidatures">) {
  await guard("ADMIN");
  const search = await searchParams;
  const params = parseListParams(search);
  const where = candidatureWhere(params);
  const [rows, total, counts] = await Promise.all([
    db.candidature.findMany({
      where,
      orderBy: { createdAt: params.sort },
      skip: (params.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        domain: true,
        experience: true,
        status: true,
        createdAt: true,
        reviewedAt: true,
        cvKey: true,
      },
    }),
    db.candidature.count({ where }),
    candidatureStatusCounts(),
  ]);
  const active = Object.entries(counts).reduce((sum, [k, v]) => (k === "ARCHIVED" ? sum : sum + (v ?? 0)), 0);

  return (
    <>
      <PageHeader title="Candidatures" description="Candidatures spontanées reçues depuis la page Carrières." />
      <ListToolbar
        placeholder="Nom, email, téléphone, motivation…"
        exportHref="/admin/export/candidatures"
        tabs={[
          { value: "", label: "Actives", count: active },
          ...Object.entries(CANDIDATURE_STATUS).map(([value, s]) => ({ value, label: s.label, count: counts[value as keyof typeof counts] ?? 0 })),
          { value: "all", label: "Toutes" },
        ]}
        filterLabel="Domaine"
        filters={Object.entries(DOMAIN_LABELS).map(([value, label]) => ({ value, label }))}
      />
      {rows.length === 0 ? (
        <EmptyState icon={FileUser} title="Aucune candidature" description="Aucune candidature ne correspond à ces critères." />
      ) : (
        <RequestTable
          basePath="/admin/candidatures"
          statuses={CANDIDATURE_STATUS}
          onBulkStatus={setCandidatureStatus}
          rows={rows.map((c) => ({
            id: c.id,
            name: `${c.firstName} ${c.lastName}`,
            email: c.email,
            subtitle: EXPERIENCE_LABELS[c.experience] ?? c.experience,
            tag: DOMAIN_LABELS[c.domain] ?? c.domain,
            status: c.status,
            createdAt: c.createdAt,
            unread: c.status === "NEW" && !c.reviewedAt,
            hasFile: !!c.cvKey,
          }))}
        />
      )}
      <Pager page={params.page} total={total} pageSize={PAGE_SIZE} basePath="/admin/candidatures" search={search} />
    </>
  );
}
