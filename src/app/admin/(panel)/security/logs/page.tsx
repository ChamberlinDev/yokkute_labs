import type { Metadata } from "next";
import { History } from "lucide-react";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { AUDIT_ACTION_LABELS, SENSITIVE_ACTIONS } from "@/lib/admin/labels";
import { parseListParams } from "@/lib/admin/queries";
import { EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { ListToolbar } from "@/components/admin/list-toolbar";
import { Pager } from "@/components/admin/pager";

export const metadata: Metadata = { title: "Journal d'audit" };

const PAGE = 50;
const GROUPS: Record<string, { label: string; prefix: string }> = {
  auth: { label: "Connexions", prefix: "auth." },
  user: { label: "Comptes", prefix: "user." },
  content: { label: "Contenu", prefix: "content." },
  requests: { label: "Demandes", prefix: "" },
  settings: { label: "Paramètres", prefix: "settings." },
};

export default async function LogsPage({ searchParams }: PageProps<"/admin/security/logs">) {
  await guard("OWNER");
  const search = await searchParams;
  const params = parseListParams(search);
  const where: Prisma.AuditLogWhereInput = {};
  if (params.status === "sensitive") where.action = { in: SENSITIVE_ACTIONS };
  else if (params.status === "requests") where.OR = [{ action: { startsWith: "message." } }, { action: { startsWith: "candidature." } }, { action: { startsWith: "export." } }];
  else if (GROUPS[params.status]) where.action = { startsWith: GROUPS[params.status].prefix };
  if (params.q) {
    where.AND = [{ OR: [{ userEmail: { contains: params.q, mode: "insensitive" } }, { ipAddress: { contains: params.q } }, { action: { contains: params.q } }] }];
  }
  const [logs, total] = await Promise.all([
    db.auditLog.findMany({ where, orderBy: { createdAt: params.sort }, skip: (params.page - 1) * PAGE, take: PAGE }),
    db.auditLog.count({ where }),
  ]);

  return (
    <>
      <PageHeader
        title="Journal d'audit"
        description="Trace horodatée de toutes les actions sensibles : connexions, comptes, contenu, demandes."
        back={{ href: "/admin/security", label: "Sécurité" }}
      />
      <ListToolbar
        placeholder="Email, adresse IP, action…"
        tabs={[
          { value: "", label: "Tout" },
          { value: "sensitive", label: "Sensibles" },
          ...Object.entries(GROUPS).map(([value, g]) => ({ value, label: g.label })),
        ]}
      />
      {logs.length === 0 ? (
        <EmptyState icon={History} title="Aucun événement" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-xs">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-3 py-2.5 font-medium">Action</th>
                <th className="px-3 py-2.5 font-medium">Utilisateur</th>
                <th className="px-3 py-2.5 font-medium">IP</th>
                <th className="px-3 py-2.5 font-medium">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((l) => (
                <tr key={l.id} className="align-top">
                  <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">
                    {l.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "medium" })}
                  </td>
                  <td className="px-3 py-2.5">
                    <Pill tone={SENSITIVE_ACTIONS.includes(l.action) ? "warning" : "neutral"}>{AUDIT_ACTION_LABELS[l.action] ?? l.action}</Pill>
                  </td>
                  <td className="px-3 py-2.5">{l.userEmail ?? "—"}</td>
                  <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">{l.ipAddress ?? "—"}</td>
                  <td className="max-w-xs px-3 py-2.5 font-mono text-xs break-all text-muted-foreground">
                    {[l.targetType, l.context ? JSON.stringify(l.context) : null].filter(Boolean).join(" ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={params.page} total={total} pageSize={PAGE} basePath="/admin/security/logs" search={search} />
    </>
  );
}
