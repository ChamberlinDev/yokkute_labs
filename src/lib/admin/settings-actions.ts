"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { SETTING_DEFAULTS, getSettings, type SettingKey } from "@/lib/settings";
import { IMAGE_TYPES, UploadError, deleteFile, uploadFile } from "@/lib/storage";
import type { FormState } from "@/lib/form-state";
import { bool, fileOf, guard, normalizeUrl, refreshSite, str } from "./action";

const TOGGLES: SettingKey[] = ["announcement_enabled", "mail_notifications_enabled", "partners_section_enabled"];
const EMAILS: SettingKey[] = ["contact_email", "rh_email", "contact_notification_email", "rh_notification_email"];
const URLS: SettingKey[] = ["linkedin_url", "facebook_url", "instagram_url", "twitter_url"];
const REQUIRED: SettingKey[] = ["site_name", "contact_email", "home_hero_title"];

export async function saveSettings(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("ADMIN");
  const current = await getSettings();
  const next: Partial<Record<SettingKey, string>> = {};
  const errors: Record<string, string> = {};

  for (const key of Object.keys(SETTING_DEFAULTS) as SettingKey[]) {
    if (key === "logo_key") continue;
    if (TOGGLES.includes(key)) {
      next[key] = bool(form, key) ? "1" : "0";
      continue;
    }
    if (!form.has(key)) continue;
    let value = str(form, key).slice(0, 2000);
    if (REQUIRED.includes(key) && !value) errors[key] = "Champ requis";
    if (EMAILS.includes(key) && value && !z.email().safeParse(value).success) errors[key] = "Email invalide";
    if (URLS.includes(key) && value) value = normalizeUrl(value) ?? "";
    if (key === "whatsapp_number") value = value.replace(/[^\d]/g, "");
    if (key === "ga_measurement_id") {
      value = value.toUpperCase();
      if (value && !/^G-[A-Z0-9]{4,20}$/.test(value)) errors[key] = "Identifiant de mesure au format G-XXXXXXXXXX";
    }
    if (key.endsWith("_url") && !URLS.includes(key) && value && !/^(\/|#|https?:\/\/)/.test(value)) {
      errors[key] = "Lien interne (/contact), ancre (#approche) ou adresse complète (https://…)";
    }
    next[key] = value;
  }
  if (Object.keys(errors).length) return { status: "error", message: "Certains champs sont invalides.", errors };

  try {
    const logo = fileOf(form, "logo");
    if (logo) {
      const { key } = await uploadFile(logo, { bucket: "public", folder: "brand", allowed: IMAGE_TYPES, maxBytes: 2 * 1024 * 1024 });
      await deleteFile("public", current.logo_key);
      next.logo_key = key;
    } else if (bool(form, "logoRemove")) {
      await deleteFile("public", current.logo_key);
      next.logo_key = "";
    }
  } catch (error) {
    if (error instanceof UploadError) return { status: "error", message: error.message, errors: { logo: error.message } };
    throw error;
  }

  const changed = (Object.entries(next) as [SettingKey, string][]).filter(([k, v]) => current[k] !== v);
  if (changed.length) {
    await db.$transaction(
      changed.map(([key, value]) => db.siteSetting.upsert({ where: { key }, create: { key, value }, update: { value } })),
    );
    await audit("settings.updated", { userId: user.id, userEmail: user.email, context: { keys: changed.map(([k]) => k) } });
    refreshSite();
  }
  return { status: "success", message: changed.length ? "Paramètres enregistrés." : "Aucune modification." };
}
