import type { Metadata } from "next";
import { Inbox } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { MESSAGE_STATUS, NEED_LABELS } from "@/lib/admin/labels";
import { PAGE_SIZE, messageStatusCounts, messageWhere, parseListParams } from "@/lib/admin/queries";
import { setMessageStatus } from "@/lib/admin/request-actions";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { ListToolbar } from "@/components/admin/list-toolbar";
import { Pager } from "@/components/admin/pager";
import { RequestTable } from "@/components/admin/request-table";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await guard("ADMIN");
  const search = await searchParams;
  const params = parseListParams(search);
  const where = messageWhere(params);
  const [rows, total, counts] = await Promise.all([
    db.contactMessage.findMany({
      where,
      orderBy: { createdAt: params.sort },
      skip: (params.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, firstName: true, lastName: true, email: true, company: true, need: true, status: true, createdAt: true, readAt: true },
    }),
    db.contactMessage.count({ where }),
    messageStatusCounts(),
  ]);
  const active = (counts.NEW ?? 0) + (counts.IN_PROGRESS ?? 0) + (counts.DONE ?? 0);

  return (
    <>
      <PageHeader title="Messages" description="Demandes reçues via le formulaire de contact." />
      <ListToolbar
        placeholder="Nom, email, entreprise, contenu…"
        exportHref="/admin/export/messages"
        tabs={[
          { value: "", label: "Actifs", count: active },
          ...Object.entries(MESSAGE_STATUS).map(([value, s]) => ({ value, label: s.label, count: counts[value as keyof typeof counts] ?? 0 })),
          { value: "all", label: "Tous" },
        ]}
        filterLabel="Besoin"
        filters={Object.entries(NEED_LABELS).map(([value, label]) => ({ value, label }))}
      />
      {rows.length === 0 ? (
        <EmptyState icon={Inbox} title="Aucun message" description="Aucun message ne correspond à ces critères." />
      ) : (
        <RequestTable
          basePath="/admin/messages"
          statuses={MESSAGE_STATUS}
          onBulkStatus={setMessageStatus}
          rows={rows.map((m) => ({
            id: m.id,
            name: `${m.firstName} ${m.lastName}`,
            email: m.email,
            subtitle: m.company,
            tag: NEED_LABELS[m.need] ?? m.need,
            status: m.status,
            createdAt: m.createdAt,
            unread: !m.readAt,
          }))}
        />
      )}
      <Pager page={params.page} total={total} pageSize={PAGE_SIZE} basePath="/admin/messages" search={search} />
    </>
  );
}
