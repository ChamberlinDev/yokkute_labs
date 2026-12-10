"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { deleteFile } from "@/lib/storage";
import type { FormState } from "@/lib/form-state";
import { guard } from "./action";

const MESSAGE_STATUSES = ["NEW", "IN_PROGRESS", "DONE", "ARCHIVED"] as const;
const CANDIDATURE_STATUSES = ["NEW", "REVIEWED", "SHORTLISTED", "REJECTED", "ARCHIVED"] as const;

const updateSchema = <T extends readonly [string, ...string[]]>(statuses: T) =>
  z.object({
    status: z.enum(statuses),
    internalNote: z
      .string()
      .trim()
      .max(5000)
      .transform((v) => v || null),
  });

// ─── Messages ────────────────────────────────────────────────

export async function updateMessage(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("ADMIN");
  const parsed = updateSchema(MESSAGE_STATUSES).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Données invalides." };
  await db.contactMessage.update({ where: { id }, data: parsed.data });
  await audit("message.updated", { userId: user.id, userEmail: user.email, targetType: "message", targetId: id, context: { status: parsed.data.status } });
  revalidatePath("/admin", "layout");
  return { status: "success", message: "Message mis à jour." };
}

export async function setMessageStatus(ids: string[], status: (typeof MESSAGE_STATUSES)[number]) {
  const user = await guard("ADMIN");
  if (!MESSAGE_STATUSES.includes(status) || ids.length === 0) return;
  await db.contactMessage.updateMany({ where: { id: { in: ids } }, data: { status } });
  await audit("message.updated", { userId: user.id, userEmail: user.email, targetType: "message", context: { ids, status } });
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: string) {
  const user = await guard("ADMIN");
  await db.contactMessage.delete({ where: { id } });
  await audit("message.deleted", { userId: user.id, userEmail: user.email, targetType: "message", targetId: id });
  revalidatePath("/admin", "layout");
  redirect("/admin/messages");
}

// ─── Candidatures ────────────────────────────────────────────

export async function updateCandidature(id: string, _prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard("ADMIN");
  const parsed = updateSchema(CANDIDATURE_STATUSES).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Données invalides." };
  await db.candidature.update({ where: { id }, data: parsed.data });
  await audit("candidature.updated", {
    userId: user.id,
    userEmail: user.email,
    targetType: "candidature",
    targetId: id,
    context: { status: parsed.data.status },
  });
  revalidatePath("/admin", "layout");
  return { status: "success", message: "Candidature mise à jour." };
}

export async function setCandidatureStatus(ids: string[], status: (typeof CANDIDATURE_STATUSES)[number]) {
  const user = await guard("ADMIN");
  if (!CANDIDATURE_STATUSES.includes(status) || ids.length === 0) return;
  await db.candidature.updateMany({ where: { id: { in: ids } }, data: { status, reviewedAt: new Date() } });
  await audit("candidature.updated", { userId: user.id, userEmail: user.email, targetType: "candidature", context: { ids, status } });
  revalidatePath("/admin", "layout");
}

export async function deleteCandidature(id: string) {
  const user = await guard("ADMIN");
  const row = await db.candidature.delete({ where: { id } });
  // Données personnelles : le CV est supprimé avec la candidature (RGPD).
  await deleteFile("private", row.cvKey);
  await audit("candidature.deleted", { userId: user.id, userEmail: user.email, targetType: "candidature", targetId: id });
  revalidatePath("/admin", "layout");
  redirect("/admin/candidatures");
}
