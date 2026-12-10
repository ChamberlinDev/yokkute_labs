import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download, ExternalLink, FileText, Mail } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { CANDIDATURE_STATUS, DOMAIN_LABELS, EXPERIENCE_LABELS } from "@/lib/admin/labels";
import { deleteCandidature, updateCandidature } from "@/lib/admin/request-actions";
import { buttonVariants } from "@/components/ui/button";
import { DefinitionList, PageHeader, Panel, Pill } from "@/components/admin/ui";
import { RequestStatusForm } from "@/components/admin/request-status-form";
import { DeleteRequestButton } from "@/components/admin/delete-request-button";

export const metadata: Metadata = { title: "Candidature" };

const size = (bytes: number | null) => (bytes ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : "");

export default async function CandidaturePage({ params }: PageProps<"/admin/candidatures/[id]">) {
  await guard("ADMIN");
  const { id } = await params;
  let c = await db.candidature.findUnique({ where: { id } });
  if (!c) notFound();
  if (!c.reviewedAt) c = await db.candidature.update({ where: { id }, data: { reviewedAt: new Date() } });
  const name = `${c.firstName} ${c.lastName}`;
  const status = CANDIDATURE_STATUS[c.status];

  return (
    <>
      <PageHeader
        title={name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Pill tone={status.tone}>{status.label}</Pill>
            Reçue le {c.createdAt.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" })}
          </span>
        }
        back={{ href: "/admin/candidatures", label: "Candidatures" }}
        actions={
          <a href={`mailto:${c.email}?subject=${encodeURIComponent("Votre candidature chez Yokkute Labs")}`} className={buttonVariants()}>
            <Mail /> Contacter
          </a>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="grid gap-6">
          <Panel title="Profil">
            <DefinitionList
              items={[
                ["Domaine", DOMAIN_LABELS[c.domain] ?? c.domain],
                ["Expérience", EXPERIENCE_LABELS[c.experience] ?? c.experience],
                ["Email", <a key="e" href={`mailto:${c.email}`} className="text-brand hover:underline">{c.email}</a>],
                ["Téléphone", c.phone],
                [
                  "Portfolio",
                  c.portfolio && (
                    <a key="p" href={c.portfolio} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand hover:underline">
                      {c.portfolio.replace(/^https?:\/\/(www\.)?/, "")} <ExternalLink className="size-3" />
                    </a>
                  ),
                ],
              ]}
            />
          </Panel>
          <Panel title="Motivation">
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{c.message}</p>
          </Panel>
        </div>
        <div className="grid gap-4 lg:sticky lg:top-20">
          {c.cvKey ? (
            <a
              href={`/admin/cv/${c.id}`}
              className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-xs transition-colors hover:border-brand/40"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
                <FileText className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{c.cvName ?? "CV.pdf"}</span>
                <span className="text-xs text-muted-foreground">PDF · {size(c.cvSize)}</span>
              </span>
              <Download className="size-4 text-muted-foreground" />
            </a>
          ) : (
            <p className="rounded-2xl border border-dashed p-4 text-center text-sm text-muted-foreground">Aucun CV joint</p>
          )}
          <Panel title="Suivi">
            <RequestStatusForm
              action={updateCandidature.bind(null, c.id)}
              status={c.status}
              note={c.internalNote}
              statuses={CANDIDATURE_STATUS}
            />
          </Panel>
          <DeleteRequestButton action={deleteCandidature.bind(null, c.id)} label="cette candidature" />
        </div>
      </div>
    </>
  );
}
