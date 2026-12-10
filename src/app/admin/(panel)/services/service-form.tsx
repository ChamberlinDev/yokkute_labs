"use client";

import type { Service } from "@/generated/prisma/client";
import { saveService } from "@/lib/admin/content-actions";
import { EntityForm } from "@/components/admin/entity-form";
import { Bilingual, FormSection, IconPicker, ImageField, LongText, Select, Text, Toggle } from "@/components/admin/fields";
import { SERVICE_CATEGORY_LABELS } from "@/lib/admin/labels";

export function ServiceForm({ service, imageUrl }: { service?: Service; imageUrl?: string | null }) {
  return (
    <EntityForm
      action={saveService.bind(null, service?.id ?? null)}
      cancelHref="/admin/services"
      submitLabel={service ? "Enregistrer" : "Créer le service"}
      aside={
        <div className="grid gap-5 rounded-2xl border bg-card p-4 shadow-xs">
          <Toggle name="isPublished" label="Publié" description="Visible sur le site public." defaultChecked={service?.isPublished ?? true} />
          <ImageField label="Visuel (optionnel)" current={imageUrl} />
        </div>
      }
    >
      <FormSection title="Identité" description="Titre et accroche affichés sur les cartes et la page Services.">
        <Bilingual>
          <Text name="titleFr" label="Titre" required defaultValue={service?.titleFr} maxLength={150} />
          <Text name="titleEn" label="Title" defaultValue={service?.titleEn} maxLength={150} />
        </Bilingual>
        <Bilingual>
          <Text
            name="badgeFr"
            label="Accroche"
            hint="Ex. « Vos opérations sont encore manuelles »"
            defaultValue={service?.badgeFr}
          />
          <Text name="badgeEn" label="Tagline" defaultValue={service?.badgeEn} />
        </Bilingual>
        <Text
          name="slug"
          label="Identifiant d'URL (slug)"
          hint="Laissez vide pour le générer depuis le titre. Sert d'ancre : /services#slug"
          defaultValue={service?.slug}
        />
        <Select
          name="category"
          label="Catégorie"
          hint="Regroupement dans le menu « Services » du site."
          defaultValue={service?.category ?? "STRATEGY"}
          options={Object.entries(SERVICE_CATEGORY_LABELS).map(([value, label]) => ({ value, label }))}
        />
        <IconPicker defaultValue={service?.icon} />
      </FormSection>
      <FormSection title="Contenu">
        <Bilingual>
          <LongText name="descriptionFr" label="Description" required rows={6} defaultValue={service?.descriptionFr} />
          <LongText name="descriptionEn" label="Description" rows={6} defaultValue={service?.descriptionEn} />
        </Bilingual>
        <Bilingual>
          <LongText name="audienceFr" label="Pour qui ?" rows={2} defaultValue={service?.audienceFr} />
          <LongText name="audienceEn" label="Who is it for?" rows={2} defaultValue={service?.audienceEn} />
        </Bilingual>
        <Bilingual>
          <LongText
            name="deliverablesFr"
            label="Livrables"
            hint="Un livrable par ligne."
            rows={5}
            defaultValue={service?.deliverablesFr.join("\n")}
          />
          <LongText name="deliverablesEn" label="Deliverables" hint="One per line." rows={5} defaultValue={service?.deliverablesEn.join("\n")} />
        </Bilingual>
      </FormSection>
    </EntityForm>
  );
}
