"use client";

import { Bell, Building2, Globe, Home, Megaphone, Share2 } from "lucide-react";
import { saveSettings } from "@/lib/admin/settings-actions";
import { EntityForm } from "@/components/admin/entity-form";
import { Bilingual, FormSection, ImageField, LongText, Text, Toggle } from "@/components/admin/fields";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type S = Record<string, string>;

export function SettingsForm({ settings: s, logoUrl }: { settings: S; logoUrl: string | null }) {
  const tabs = [
    { value: "general", label: "Général", icon: Building2 },
    { value: "home", label: "Accueil", icon: Home },
    { value: "announce", label: "Annonce", icon: Megaphone },
    { value: "contact", label: "Coordonnées", icon: Globe },
    { value: "social", label: "Réseaux", icon: Share2 },
    { value: "notif", label: "Notifications", icon: Bell },
  ];
  return (
    <EntityForm
      action={saveSettings}
      submitLabel="Enregistrer"
      aside={
        <div className="grid gap-5 rounded-2xl border bg-card p-4 shadow-xs">
          <ImageField
            name="logo"
            label="Logo (optionnel)"
            current={logoUrl}
            aspect="aspect-square"
            contain
            hint="Remplace le logo par défaut dans l'en-tête — PNG/SVG, 2 Mo max."
          />
          <Toggle
            name="partners_section_enabled"
            label="Section Partenaires"
            description="Bandeau de logos et section dédiée sur l'accueil."
            defaultChecked={s.partners_section_enabled === "1"}
          />
        </div>
      }
    >
      <Tabs defaultValue="general">
        <TabsList className="no-scrollbar w-full justify-start overflow-x-auto">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              <t.icon /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="general" keepMounted className="mt-4 grid gap-6 data-hidden:hidden">
          <FormSection title="Identité">
            <Text name="site_name" label="Nom du site" required defaultValue={s.site_name} />
            <Bilingual>
              <Text name="site_tagline" label="Slogan" defaultValue={s.site_tagline} />
              <Text name="site_tagline_en" label="Tagline" defaultValue={s.site_tagline_en} />
            </Bilingual>
            <Bilingual>
              <LongText name="footer_text" label="Texte du pied de page" rows={3} defaultValue={s.footer_text} />
              <LongText name="footer_text_en" label="Footer text" rows={3} defaultValue={s.footer_text_en} />
            </Bilingual>
            <Bilingual>
              <Text name="home_meta_title" label="Titre SEO de l'accueil" hint="≈ 60 caractères." defaultValue={s.home_meta_title} />
              <Text name="home_meta_title_en" label="Home SEO title" defaultValue={s.home_meta_title_en} />
            </Bilingual>
          </FormSection>
        </TabsContent>

        <TabsContent value="home" keepMounted className="mt-4 grid gap-6 data-hidden:hidden">
          <FormSection title="Bannière d'accueil" description="Le premier écran vu par vos visiteurs.">
            <Bilingual>
              <LongText
                name="home_hero_title"
                label="Titre principal"
                required
                rows={2}
                hint="Retour à la ligne = nouvelle ligne. La dernière ligne est en dégradé vert."
                defaultValue={s.home_hero_title}
              />
              <LongText name="home_hero_title_en" label="Main title" rows={2} defaultValue={s.home_hero_title_en} />
            </Bilingual>
            <Bilingual>
              <LongText name="home_hero_sub" label="Sous-titre" rows={3} defaultValue={s.home_hero_sub} />
              <LongText name="home_hero_sub_en" label="Subtitle" rows={3} defaultValue={s.home_hero_sub_en} />
            </Bilingual>
          </FormSection>
          <FormSection title="Boutons d'action">
            <Bilingual>
              <Text name="home_primary_cta_label" label="Bouton principal" defaultValue={s.home_primary_cta_label} />
              <Text name="home_primary_cta_label_en" label="Primary button" defaultValue={s.home_primary_cta_label_en} />
            </Bilingual>
            <Text name="home_primary_cta_url" label="Lien du bouton principal" hint="Ex. /contact" defaultValue={s.home_primary_cta_url} />
            <Bilingual>
              <Text name="home_secondary_cta_label" label="Bouton secondaire" defaultValue={s.home_secondary_cta_label} />
              <Text name="home_secondary_cta_label_en" label="Secondary button" defaultValue={s.home_secondary_cta_label_en} />
            </Bilingual>
            <Text name="home_secondary_cta_url" label="Lien du bouton secondaire" hint="Ex. #approche ou /services" defaultValue={s.home_secondary_cta_url} />
          </FormSection>
        </TabsContent>

        <TabsContent value="announce" keepMounted className="mt-4 grid gap-6 data-hidden:hidden">
          <FormSection title="Bandeau d'annonce" description="Petite pastille affichée en haut du site (nouvelle offre, événement…).">
            <Toggle name="announcement_enabled" label="Afficher l'annonce" defaultChecked={s.announcement_enabled === "1"} />
            <Bilingual>
              <Text name="announcement_text" label="Texte" maxLength={120} defaultValue={s.announcement_text} />
              <Text name="announcement_text_en" label="Text" maxLength={120} defaultValue={s.announcement_text_en} />
            </Bilingual>
            <Text name="announcement_url" label="Lien" hint="Ex. /services" defaultValue={s.announcement_url} />
          </FormSection>
        </TabsContent>

        <TabsContent value="contact" keepMounted className="mt-4 grid gap-6 data-hidden:hidden">
          <FormSection title="Coordonnées publiques">
            <div className="grid gap-4 md:grid-cols-2">
              <Text name="contact_email" label="Email de contact" type="email" required defaultValue={s.contact_email} />
              <Text name="rh_email" label="Email recrutement" type="email" defaultValue={s.rh_email} />
              <Text name="contact_phone" label="Téléphone" defaultValue={s.contact_phone} />
              <Text name="whatsapp_number" label="Numéro WhatsApp" hint="Format international sans + (ex. 221771488937)." defaultValue={s.whatsapp_number} />
            </div>
            <Bilingual>
              <Text name="contact_address" label="Adresse" defaultValue={s.contact_address} />
              <Text name="contact_address_en" label="Address" defaultValue={s.contact_address_en} />
            </Bilingual>
          </FormSection>
        </TabsContent>

        <TabsContent value="social" keepMounted className="mt-4 grid gap-6 data-hidden:hidden">
          <FormSection title="Réseaux sociaux" description="Laissez vide pour masquer l'icône sur le site.">
            <Text name="linkedin_url" label="LinkedIn" placeholder="https://www.linkedin.com/company/…" defaultValue={s.linkedin_url} />
            <Text name="facebook_url" label="Facebook" placeholder="https://facebook.com/…" defaultValue={s.facebook_url} />
            <Text name="instagram_url" label="Instagram" placeholder="https://instagram.com/…" defaultValue={s.instagram_url} />
            <Text name="twitter_url" label="X (Twitter)" placeholder="https://x.com/…" defaultValue={s.twitter_url} />
          </FormSection>
          <FormSection
            title="Mesure d'audience"
            description="Google Analytics n'est chargé qu'après accord du visiteur (bandeau cookies). Laissez vide pour le désactiver."
          >
            <Text name="ga_measurement_id" label="Identifiant Google Analytics" placeholder="G-XXXXXXXXXX" defaultValue={s.ga_measurement_id} />
          </FormSection>
        </TabsContent>

        <TabsContent value="notif" keepMounted className="mt-4 grid gap-6 data-hidden:hidden">
          <FormSection title="Notifications par email" description="Un email est envoyé à chaque nouveau message ou candidature.">
            <Toggle name="mail_notifications_enabled" label="Activer les notifications" defaultChecked={s.mail_notifications_enabled === "1"} />
            <div className="grid gap-4 md:grid-cols-2">
              <Text
                name="contact_notification_email"
                label="Destinataire — messages"
                type="email"
                hint="Vide = email de contact."
                defaultValue={s.contact_notification_email}
              />
              <Text
                name="rh_notification_email"
                label="Destinataire — candidatures"
                type="email"
                hint="Vide = email recrutement."
                defaultValue={s.rh_notification_email}
              />
            </div>
          </FormSection>
        </TabsContent>
      </Tabs>
    </EntityForm>
  );
}
