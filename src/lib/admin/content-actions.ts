"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { IMAGE_TYPES, UploadError, deleteFile, uploadFile } from "@/lib/storage";
import { fieldErrors, type FormState } from "@/lib/form-state";
import { ICON_NAMES } from "@/components/shared/icon";
import { bool, fileOf, guard, lines, normalizeUrl, refreshSite } from "./action";

// ─── Outils communs ──────────────────────────────────────────

export type Entity = "service" | "team" | "partner" | "faq";

const IMAGE_MAX = 5 * 1024 * 1024;
const LABELS: Record<Entity, string> = { service: "Service", team: "Membre", partner: "Partenaire", faq: "Question" };
const LIST_PATH: Record<Entity, string> = {
  service: "/admin/services",
  team: "/admin/team",
  partner: "/admin/partners",
  faq: "/admin/faq",
};

/** Accès générique aux modèles ordonnables (même forme pour les quatre tables). */
type Row = { id: string; position: number; [key: string]: unknown };
type Delegate = {
  findMany(args: object): Promise<Row[]>;
  findUnique(args: object): Promise<Row | null>;
  update(args: object): Promise<unknown>;
  delete(args: object): Promise<unknown>;
  aggregate(args: object): Promise<{ _max: { position: number | null } }>;
};
const delegate = (entity: Entity) =>
  ({ service: db.service, team: db.teamMember, partner: db.partner, faq: db.faq })[entity] as unknown as Delegate;

const VISIBILITY_FIELD: Record<Entity, string> = {
  service: "isPublished",
  team: "isActive",
  partner: "isActive",
  faq: "isPublished",
};
const FILE_FIELD: Partial<Record<Entity, string>> = { service: "imageKey", team: "imageKey", partner: "logoKey" };

async function nextPosition(entity: Entity) {
  const { _max } = await delegate(entity).aggregate({ _max: { position: true } });
  return (_max.position ?? -1) + 1;
}

/** Gère le champ image d'un formulaire : nouveau fichier, suppression ou conservation. */
async function handleImage(form: FormData, field: string, folder: string, current: string | null) {
  const file = fileOf(form, field);
  if (file) {
    const { key } = await uploadFile(file, { bucket: "public", folder, allowed: IMAGE_TYPES, maxBytes: IMAGE_MAX });
    await deleteFile("public", current);
    return key;
  }
  if (bool(form, `${field}Remove`)) {
    await deleteFile("public", current);
    return null;
  }
  return current;
}

function failure(error: unknown): FormState {
  if (error instanceof UploadError) return { status: "error", message: error.message, errors: { image: error.message } };
  if (typeof error === "object" && error && "code" in error && error.code === "P2002") {
    return { status: "error", message: "Cette valeur existe déjà.", errors: { slug: "Ce slug est déjà utilisé." } };
  }
  console.error("[admin]", error);
  return { status: "error", message: "Enregistrement impossible. Réessayez." };
}

const invalid = (issues: z.core.$ZodIssue[]): FormState => ({
  status: "error",
  message: "Certains champs sont invalides.",
  errors: fieldErrors(issues),
});

const required = (max: number) => z.string().trim().min(1, "Champ requis").max(max, `${max} caractères maximum`);
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères maximum`)
    .transform((v) => v || null);

// ─── Actions de liste : ordre, visibilité, suppression ───────

export async function moveItem(entity: Entity, id: string, direction: "up" | "down") {
  await guard("EDITOR");
  const rows = await delegate(entity).findMany({ select: { id: true, position: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const index = rows.findIndex((r) => r.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= rows.length) return;
  [rows[index], rows[target]] = [rows[target], rows[index]];
  await db.$transaction(
    rows.map((row, position) => delegate(entity).update({ where: { id: row.id }, data: { position } }) as never),
  );
  refreshSite();
}

export async function toggleVisibility(entity: Entity, id: string, value: boolean) {
  const user = await guard("EDITOR");
  await delegate(entity).update({ where: { id }, data: { [VISIBILITY_FIELD[entity]]: value } });
  await audit("content.updated", { userId: user.id, userEmail: user.email, targetType: entity, targetId: id, context: { visible: value } });
  refreshSite();
}

export async function toggleFeatured(id: string, value: boolean) {
  const user = await guard("EDITOR");
  await db.partner.update({ where: { id }, data: { isFeatured: value } });
  await audit("content.updated", { userId: user.id, userEmail: user.email, targetType: "partner", targetId: id, context: { featured: value } });
  refreshSite();
}

export async function deleteItem(entity: Entity, id: string) {
  const user = await guard("EDITOR");
  const row = await delegate(entity).findUnique({ where: { id } });
  if (!row) return;
  await delegate(entity).delete({ where: { id } });
  const fileField = FILE_FIELD[entity];
  if (fileField) await deleteFile("public", row[fileField] as string | null);
  await audit("content.deleted", {
    userId: user.id,
    userEmail: user.email,
    targetType: entity,
    targetId: id,
    context: { label: String(row.titleFr ?? row.name ?? row.questionFr ?? "") },
  });
  refreshSite();
}

async function saved(entity: Entity, id: string, created: boolean, user: { id: string; email: string }): Promise<FormState> {
  await audit(created ? "content.created" : "content.updated", { userId: user.id, userEmail: user.email, targetType: entity, targetId: id });
  refreshSite();
  return {
    status: "success",
    message: `${LABELS[entity]} ${created ? "créé" : "enregistré"}${entity === "faq" ? "e" : ""}.`,
    redirectTo: LIST_PATH[entity],
  };
}

// ─── Services ────────────────────────────────────────────────

const slugify = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function saveService(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("EDITOR");
  const schema = z.object({
    titleFr: required(150),
    titleEn: optional(150),
    slug: z
      .string()
      .trim()
      .max(120)
      .transform((v) => slugify(v)),
    icon: z.enum(ICON_NAMES as [string, ...string[]], { message: "Icône inconnue" }),
    category: z.enum(["STRATEGY", "DIGITAL", "DATA_AI"], { message: "Catégorie inconnue" }),
    badgeFr: optional(120),
    badgeEn: optional(120),
    descriptionFr: required(3000),
    descriptionEn: optional(3000),
    audienceFr: optional(500),
    audienceEn: optional(500),
  });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error.issues);
  const data = { ...parsed.data, slug: parsed.data.slug || slugify(parsed.data.titleFr) };

  try {
    const current = id ? await db.service.findUniqueOrThrow({ where: { id } }) : null;
    const imageKey = await handleImage(form, "image", "services", current?.imageKey ?? null);
    const payload = {
      ...data,
      deliverablesFr: lines(form, "deliverablesFr").slice(0, 12),
      deliverablesEn: lines(form, "deliverablesEn").slice(0, 12),
      isPublished: bool(form, "isPublished"),
      imageKey,
    };
    const row = current
      ? await db.service.update({ where: { id: current.id }, data: payload })
      : await db.service.create({ data: { ...payload, position: await nextPosition("service") } });
    return saved("service", row.id, !current, user);
  } catch (error) {
    return failure(error);
  }
}

// ─── Équipe ──────────────────────────────────────────────────

export async function saveTeamMember(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("EDITOR");
  const schema = z.object({
    name: required(120),
    roleFr: required(150),
    roleEn: optional(150),
    bioFr: optional(1000),
    bioEn: optional(1000),
    linkedinUrl: optional(300).refine((v) => !v || /^(https?:\/\/)?([\w-]+\.)?linkedin\.com\//i.test(v), "Lien LinkedIn invalide"),
  });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error.issues);

  try {
    const current = id ? await db.teamMember.findUniqueOrThrow({ where: { id } }) : null;
    const imageKey = await handleImage(form, "image", "team", current?.imageKey ?? null);
    const payload = {
      ...parsed.data,
      linkedinUrl: normalizeUrl(parsed.data.linkedinUrl),
      isActive: bool(form, "isActive"),
      imageKey,
    };
    const row = current
      ? await db.teamMember.update({ where: { id: current.id }, data: payload })
      : await db.teamMember.create({ data: { ...payload, position: await nextPosition("team") } });
    return saved("team", row.id, !current, user);
  } catch (error) {
    return failure(error);
  }
}

// ─── Partenaires ─────────────────────────────────────────────

export async function savePartner(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("EDITOR");
  const schema = z.object({
    name: required(150),
    kind: z.enum(["PARTNER", "CLIENT", "INSTITUTION"]),
    websiteUrl: optional(300).refine((v) => !v || /^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(v), "Adresse web invalide"),
    descriptionFr: optional(500),
    descriptionEn: optional(500),
  });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error.issues);

  try {
    const current = id ? await db.partner.findUniqueOrThrow({ where: { id } }) : null;
    const logoKey = await handleImage(form, "image", "partners", current?.logoKey ?? null);
    const payload = {
      ...parsed.data,
      websiteUrl: normalizeUrl(parsed.data.websiteUrl),
      isActive: bool(form, "isActive"),
      isFeatured: bool(form, "isFeatured"),
      logoKey,
    };
    const row = current
      ? await db.partner.update({ where: { id: current.id }, data: payload })
      : await db.partner.create({ data: { ...payload, position: await nextPosition("partner") } });
    return saved("partner", row.id, !current, user);
  } catch (error) {
    return failure(error);
  }
}

// ─── FAQ ─────────────────────────────────────────────────────

export async function saveFaq(id: string | null, _prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("EDITOR");
  const schema = z.object({
    questionFr: required(300),
    questionEn: optional(300),
    answerFr: required(3000),
    answerEn: optional(3000),
  });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error.issues);

  try {
    const payload = { ...parsed.data, isPublished: bool(form, "isPublished") };
    const row = id
      ? await db.faq.update({ where: { id }, data: payload })
      : await db.faq.create({ data: { ...payload, position: await nextPosition("faq") } });
    return saved("faq", row.id, !id, user);
  } catch (error) {
    return failure(error);
  }
}
