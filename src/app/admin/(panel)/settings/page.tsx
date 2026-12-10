import type { Metadata } from "next";
import { guard } from "@/lib/admin/action";
import { getSettings } from "@/lib/settings";
import { mediaUrl } from "@/lib/storage";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  await guard("ADMIN");
  const settings = await getSettings();
  return (
    <>
      <PageHeader title="Paramètres du site" description="Textes clés, coordonnées, réseaux sociaux et notifications. Les changements sont visibles immédiatement." />
      <SettingsForm settings={settings} logoUrl={mediaUrl(settings.logo_key)} />
    </>
  );
}
