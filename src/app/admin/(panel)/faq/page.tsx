import type { Metadata } from "next";
import Link from "next/link";
import { CircleHelp, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageHeader, Pill } from "@/components/admin/ui";
import { RowActions, VisibilitySwitch } from "@/components/admin/row-actions";

export const metadata: Metadata = { title: "FAQ" };

export default async function FaqPage() {
  await guard("EDITOR");
  const faqs = await db.faq.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const newButton = (
    <Link href="/admin/faq/new" className={buttonVariants()}>
      <Plus /> Nouvelle question
    </Link>
  );
  return (
    <>
      <PageHeader title="FAQ" description="Questions fréquentes de la page FAQ (aussi exploitées par l'assistant du site)." actions={newButton} />
      {faqs.length === 0 ? (
        <EmptyState icon={CircleHelp} title="Aucune question" action={newButton} />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card shadow-xs">
          {faqs.map((f, i) => (
            <li key={f.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
              <span className="w-5 font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/faq/${f.id}`} className="line-clamp-1 font-medium hover:underline">
                  {f.questionFr}
                </Link>
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{f.answerFr}</p>
                {!f.questionEn && <Pill tone="warning" className="mt-1">Traduction EN manquante</Pill>}
              </div>
              <VisibilitySwitch entity="faq" id={f.id} value={f.isPublished} label="Publier la question" />
              <RowActions
                entity="faq"
                id={f.id}
                label={f.questionFr.slice(0, 40)}
                editHref={`/admin/faq/${f.id}`}
                isFirst={i === 0}
                isLast={i === faqs.length - 1}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
