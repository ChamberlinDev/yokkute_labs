"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { getDictionary } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { sendNotification } from "@/lib/mail";
import { PDF_TYPES, UploadError, uploadFile } from "@/lib/storage";
import { fieldErrors, type FormState } from "@/lib/form-state";

const NEEDS = ["audit", "conseil", "referencement", "integration", "ia", "formation", "bigdata", "partenariat", "orientation"] as const;
const DOMAINS = ["dev", "data", "conseil", "projet", "formation", "commercial", "marketing", "autre"] as const;
const EXPERIENCES = ["junior", "confirme", "senior", "expert"] as const;
const CV_MAX_BYTES = 10 * 1024 * 1024;

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);

function values(form: FormData) {
  const out: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === "string" && k !== "website") out[k] = v;
  return out;
}

function resolveLocale(form: FormData): Locale {
  const value = form.get("locale");
  return typeof value === "string" && isLocale(value) ? value : "fr";
}

function adminUrl(path: string) {
  return `${process.env.APP_URL ?? ""}${path}`;
}

// ─── Formulaire de contact ───────────────────────────────────

export async function submitContact(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = resolveLocale(form);
  const t = getDictionary(locale);

  // Champ piège invisible : un robot le remplit, un humain non.
  if (form.get("website")) return { status: "success", message: t.contact.form.success };
  if (!(await rateLimit("contact", 5, 10 * 60_000))) return { status: "error", message: t.errors.rateLimited, values: values(form) };

  const schema = z.object({
    firstName: text(100).min(1, t.common.required),
    lastName: text(100).min(1, t.common.required),
    email: z.string().trim().toLowerCase().max(255).email(t.errors.email),
    whatsapp: optionalText(50),
    company: optionalText(255),
    need: z.enum(NEEDS, { message: t.common.required }),
    message: text(5000).min(20, t.errors.minMessage),
  });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { status: "error", message: t.errors.invalid, errors: fieldErrors(parsed.error.issues), values: values(form) };
  }
  const data = parsed.data;

  const message = await db.contactMessage.create({
    data: { ...data, locale, orientationRequested: data.need === "orientation" },
  });

  const settings = await getSettings();
  if (settings.mail_notifications_enabled === "1") {
    await sendNotification({
      to: settings.contact_notification_email || settings.contact_email,
      replyTo: data.email,
      subject: `Nouveau message — ${data.firstName} ${data.lastName}`,
      title: "Nouveau message de contact",
      rows: [
        ["Nom", `${data.firstName} ${data.lastName}`],
        ["Email", data.email],
        ["WhatsApp", data.whatsapp],
        ["Entreprise", data.company],
        ["Besoin", getDictionary("fr").contact.form.needs[data.need]],
      ],
      body: data.message,
      cta: { label: "Ouvrir dans l'admin", url: adminUrl(`/admin/messages/${message.id}`) },
    });
  }

  return { status: "success", message: t.contact.form.success };
}

// ─── Candidature spontanée ───────────────────────────────────

export async function submitCandidature(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = resolveLocale(form);
  const t = getDictionary(locale);

  if (form.get("website")) return { status: "success", message: t.careers.form.success };
  if (!(await rateLimit("candidature", 3, 10 * 60_000))) return { status: "error", message: t.errors.rateLimited, values: values(form) };

  const schema = z.object({
    firstName: text(100).min(1, t.common.required),
    lastName: text(100).min(1, t.common.required),
    email: z.string().trim().toLowerCase().max(255).email(t.errors.email),
    phone: optionalText(50),
    domain: z.enum(DOMAINS, { message: t.common.required }),
    experience: z.enum(EXPERIENCES, { message: t.common.required }),
    portfolio: z
      .string()
      .trim()
      .max(255)
      .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v || null))
      .pipe(z.string().url(t.errors.url).nullable()),
    message: text(5000).min(20, t.errors.minMessage),
  });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { status: "error", message: t.errors.invalid, errors: fieldErrors(parsed.error.issues), values: values(form) };
  }

  let cv: { key: string; name: string; size: number } | null = null;
  const file = form.get("cv");
  if (file instanceof File && file.size > 0) {
    try {
      const stored = await uploadFile(file, { bucket: "private", folder: "cv", allowed: PDF_TYPES, maxBytes: CV_MAX_BYTES });
      cv = { key: stored.key, name: file.name.slice(0, 200), size: stored.size };
    } catch (error) {
      if (error instanceof UploadError) {
        return { status: "error", message: t.errors.invalid, errors: { cv: t.errors.cv }, values: values(form) };
      }
      console.error("[candidature] upload CV", error);
      return { status: "error", message: t.errors.generic, values: values(form) };
    }
  }

  const data = parsed.data;
  const candidature = await db.candidature.create({
    data: { ...data, locale, cvKey: cv?.key, cvName: cv?.name, cvSize: cv?.size },
  });

  const settings = await getSettings();
  if (settings.mail_notifications_enabled === "1") {
    const fr = getDictionary("fr").careers.form;
    await sendNotification({
      to: settings.rh_notification_email || settings.rh_email,
      replyTo: data.email,
      subject: `Nouvelle candidature — ${data.firstName} ${data.lastName}`,
      title: "Nouvelle candidature spontanée",
      rows: [
        ["Nom", `${data.firstName} ${data.lastName}`],
        ["Email", data.email],
        ["Téléphone", data.phone],
        ["Domaine", fr.domains[data.domain]],
        ["Expérience", fr.experiences[data.experience]],
        ["Portfolio", data.portfolio],
        ["CV", cv ? `${cv.name} (${Math.round(cv.size / 1024)} Ko)` : "Non fourni"],
      ],
      body: data.message,
      cta: { label: "Ouvrir dans l'admin", url: adminUrl(`/admin/candidatures/${candidature.id}`) },
    });
  }

  return { status: "success", message: t.careers.form.success };
}
