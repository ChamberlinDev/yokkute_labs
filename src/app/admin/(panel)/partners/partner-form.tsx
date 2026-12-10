"use client";

import type { Partner } from "@/generated/prisma/client";
import { savePartner } from "@/lib/admin/content-actions";
import { PARTNER_KIND_LABELS } from "@/lib/admin/labels";
import { EntityForm } from "@/components/admin/entity-form";
import { Bilingual, FormSection, ImageField, LongText, Select, Text, Toggle } from "@/components/admin/fields";

export function PartnerForm({ partner, logoUrl }: { partner?: Partner; logoUrl?: string | null }) {
  return (
    <EntityForm
      action={savePartner.bind(null, partner?.id ?? null)}
      cancelHref="/admin/partners"
      submitLabel={partner ? "Enregistrer" : "Ajouter le partenaire"}
      aside={
        <div className="grid gap-5 rounded-2xl border bg-card p-4 shadow-xs">
          <Toggle name="isActive" label="Affiché sur le site" defaultChecked={partner?.isActive ?? true} />
          <Toggle
            name="isFeatured"
            label="Partenaire clé"
            description="Mis en avant en premier, avec un badge."
            defaultChecked={partner?.isFeatured}
          />
          <ImageField
            label="Logo"
            current={logoUrl}
            aspect="aspect-[3/2]"
            contain
            hint="SVG ou PNG transparent recommandé — 5 Mo max."
          />
        </div>
      }
    >
      <FormSection title="Organisation">
        <Text name="name" label="Nom" required defaultValue={partner?.name} maxLength={150} />
        <div className="grid gap-4 md:grid-cols-2">
          <Select
            name="kind"
            label="Type"
            defaultValue={partner?.kind ?? "PARTNER"}
            options={Object.entries(PARTNER_KIND_LABELS).map(([value, label]) => ({ value, label }))}
          />
          <Text name="websiteUrl" label="Site web" placeholder="https://…" defaultValue={partner?.websiteUrl} />
        </div>
        <Bilingual>
          <LongText
            name="descriptionFr"
            label="Description courte"
            hint="Nature de la collaboration, en une ou deux phrases."
            rows={3}
            maxLength={500}
            defaultValue={partner?.descriptionFr}
          />
          <LongText name="descriptionEn" label="Short description" rows={3} maxLength={500} defaultValue={partner?.descriptionEn} />
        </Bilingual>
      </FormSection>
    </EntityForm>
  );
}
