"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { hashPassword } from "@/lib/auth/password";
import { getCurrentUser } from "@/lib/auth/session";
import { fieldErrors, type FormState } from "@/lib/form-state";
import type { UserRole } from "@/generated/prisma/client";
import { guard } from "./action";

const ROLES = ["OWNER", "ADMIN", "EDITOR"] as const;

/** Mot de passe temporaire robuste (sans caractères ambigus), à changer à la première connexion. */
function temporaryPassword() {
  const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789", "!@#$%*?-"];
  const all = sets.join("");
  const chars = sets.map((s) => s[randomInt(s.length)]);
  while (chars.length < 16) chars.push(all[randomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

async function activeOwners(excludeId?: string) {
  return db.user.count({ where: { role: "OWNER", disabledAt: null, id: excludeId ? { not: excludeId } : undefined } });
}

type Result = { ok: true; message: string; password?: string } | { ok: false; message: string };

export async function createUser(_prev: FormState, form: FormData): Promise<FormState> {
  const owner = await guard("OWNER");
  const parsed = z
    .object({
      name: z.string().trim().min(2, "Nom requis").max(120),
      email: z.string().trim().toLowerCase().email("Email invalide").max(255),
      role: z.enum(ROLES),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error.issues) };
  if (await db.user.findUnique({ where: { email: parsed.data.email } })) {
    return { status: "error", errors: { email: "Un compte existe déjà avec cet email." } };
  }
  const password = temporaryPassword();
  const user = await db.user.create({
    data: { ...parsed.data, passwordHash: await hashPassword(password), forcePasswordReset: true },
  });
  await audit("user.created", { userId: owner.id, userEmail: owner.email, targetType: "user", targetId: user.id, context: { email: user.email, role: user.role } });
  revalidatePath("/admin/security");
  return { status: "success", message: `Compte créé pour ${user.email}.`, values: { password, email: user.email } };
}

export async function setUserRole(id: string, role: UserRole): Promise<Result> {
  const owner = await guard("OWNER");
  if (id === owner.id) return { ok: false, message: "Vous ne pouvez pas modifier votre propre rôle." };
  if (!ROLES.includes(role)) return { ok: false, message: "Rôle inconnu." };
  const target = await db.user.findUniqueOrThrow({ where: { id } });
  if (target.role === "OWNER" && role !== "OWNER" && (await activeOwners(id)) === 0) {
    return { ok: false, message: "Il doit rester au moins un propriétaire actif." };
  }
  await db.user.update({ where: { id }, data: { role } });
  await audit("user.updated", { userId: owner.id, userEmail: owner.email, targetType: "user", targetId: id, context: { role } });
  revalidatePath("/admin/security");
  return { ok: true, message: "Rôle mis à jour." };
}

export async function setUserDisabled(id: string, disabled: boolean): Promise<Result> {
  const owner = await guard("OWNER");
  if (id === owner.id) return { ok: false, message: "Vous ne pouvez pas désactiver votre propre compte." };
  const target = await db.user.findUniqueOrThrow({ where: { id } });
  if (disabled && target.role === "OWNER" && (await activeOwners(id)) === 0) {
    return { ok: false, message: "Il doit rester au moins un propriétaire actif." };
  }
  await db.$transaction([
    db.user.update({ where: { id }, data: { disabledAt: disabled ? new Date() : null, failedLogins: 0, lockedUntil: null } }),
    ...(disabled ? [db.session.deleteMany({ where: { userId: id } })] : []),
  ]);
  await audit(disabled ? "user.disabled" : "user.enabled", { userId: owner.id, userEmail: owner.email, targetType: "user", targetId: id, context: { email: target.email } });
  revalidatePath("/admin/security");
  return { ok: true, message: disabled ? "Compte désactivé, sessions fermées." : "Compte réactivé." };
}

export async function unlockUser(id: string): Promise<Result> {
  const owner = await guard("OWNER");
  await db.user.update({ where: { id }, data: { failedLogins: 0, lockedUntil: null } });
  await audit("user.unlocked", { userId: owner.id, userEmail: owner.email, targetType: "user", targetId: id });
  revalidatePath("/admin/security");
  return { ok: true, message: "Compte déverrouillé." };
}

export async function resetUserPassword(id: string): Promise<Result> {
  const owner = await guard("OWNER");
  if (id === owner.id) return { ok: false, message: "Utilisez « Mon compte » pour changer votre mot de passe." };
  const password = temporaryPassword();
  await db.$transaction([
    db.user.update({
      where: { id },
      data: { passwordHash: await hashPassword(password), forcePasswordReset: true, failedLogins: 0, lockedUntil: null },
    }),
    db.session.deleteMany({ where: { userId: id } }),
  ]);
  await audit("user.password_reset", { userId: owner.id, userEmail: owner.email, targetType: "user", targetId: id });
  revalidatePath("/admin/security");
  return { ok: true, message: "Mot de passe réinitialisé.", password };
}

// ─── Mon compte ──────────────────────────────────────────────

export async function updateProfile(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await guard();
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 120) return { status: "error", errors: { name: "Entre 2 et 120 caractères." } };
  await db.user.update({ where: { id: user.id }, data: { name } });
  await audit("user.updated", { userId: user.id, userEmail: user.email, targetType: "user", targetId: user.id, context: { name } });
  revalidatePath("/admin", "layout");
  return { status: "success", message: "Profil mis à jour." };
}

export async function revokeSession(sessionId: string) {
  const user = await getCurrentUser();
  if (!user || sessionId === user.sessionId) return;
  await db.session.deleteMany({ where: { id: sessionId, userId: user.id } });
  await audit("auth.sessions_revoked", { userId: user.id, userEmail: user.email, context: { count: 1 } });
  revalidatePath("/admin/account");
}
