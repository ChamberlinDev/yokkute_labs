"use client";

import type { TeamMember } from "@/generated/prisma/client";
import { saveTeamMember } from "@/lib/admin/content-actions";
import { EntityForm } from "@/components/admin/entity-form";
import { Bilingual, FormSection, ImageField, LongText, Text, Toggle } from "@/components/admin/fields";

export function TeamForm({ member, imageUrl }: { member?: TeamMember; imageUrl?: string | null }) {
  return (
    <EntityForm
      action={saveTeamMember.bind(null, member?.id ?? null)}
      cancelHref="/admin/team"
      submitLabel={member ? "Enregistrer" : "Ajouter le membre"}
      aside={
        <div className="grid gap-5 rounded-2xl border bg-card p-4 shadow-xs">
          <Toggle name="isActive" label="Affiché sur le site" defaultChecked={member?.isActive ?? true} />
          <ImageField label="Photo" current={imageUrl} aspect="aspect-[4/5]" hint="Portrait vertical recommandé — 5 Mo max." />
        </div>
      }
    >
      <FormSection title="Profil">
        <Text name="name" label="Nom complet" required defaultValue={member?.name} maxLength={120} />
        <Bilingual>
          <Text name="roleFr" label="Poste" required defaultValue={member?.roleFr} />
          <Text name="roleEn" label="Role" defaultValue={member?.roleEn} />
        </Bilingual>
        <Bilingual>
          <LongText name="bioFr" label="Courte bio" rows={3} defaultValue={member?.bioFr} maxLength={1000} />
          <LongText name="bioEn" label="Short bio" rows={3} defaultValue={member?.bioEn} maxLength={1000} />
        </Bilingual>
        <Text name="linkedinUrl" label="Profil LinkedIn" placeholder="https://www.linkedin.com/in/…" defaultValue={member?.linkedinUrl} />
      </FormSection>
    </EntityForm>
  );
}
