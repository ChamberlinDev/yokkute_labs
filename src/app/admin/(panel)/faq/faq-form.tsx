"use client";

import type { Faq } from "@/generated/prisma/client";
import { saveFaq } from "@/lib/admin/content-actions";
import { EntityForm } from "@/components/admin/entity-form";
import { Bilingual, FormSection, LongText, Text, Toggle } from "@/components/admin/fields";

export function FaqForm({ faq }: { faq?: Faq }) {
  return (
    <EntityForm
      action={saveFaq.bind(null, faq?.id ?? null)}
      cancelHref="/admin/faq"
      submitLabel={faq ? "Enregistrer" : "Ajouter la question"}
      aside={
        <div className="rounded-2xl border bg-card p-4 shadow-xs">
          <Toggle name="isPublished" label="Publiée" defaultChecked={faq?.isPublished ?? true} />
        </div>
      }
    >
      <FormSection title="Question & réponse">
        <Bilingual>
          <Text name="questionFr" label="Question" required defaultValue={faq?.questionFr} maxLength={300} />
          <Text name="questionEn" label="Question" defaultValue={faq?.questionEn} maxLength={300} />
        </Bilingual>
        <Bilingual>
          <LongText name="answerFr" label="Réponse" required rows={7} defaultValue={faq?.answerFr} />
          <LongText name="answerEn" label="Answer" rows={7} defaultValue={faq?.answerEn} />
        </Bilingual>
      </FormSection>
    </EntityForm>
  );
}
