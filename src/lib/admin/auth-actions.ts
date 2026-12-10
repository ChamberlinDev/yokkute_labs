"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import { hashPassword, isPasswordCompromised, passwordPolicyErrors, verifyPassword } from "@/lib/auth/password";
import { fieldErrors, type FormState } from "@/lib/form-state";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

let dummyHash: Promise<string> | null = null;
/** Hash factice : la durée de réponse reste la même que l'email existe ou non. */
const getDummyHash = () => (dummyHash ??= hashPassword("yokkute-timing-guard"));

function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login") ? next : "/admin";
}

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const remember = form.get("remember") === "on";
  const values = { email };

  if (!(await rateLimit("admin-login", 10, 15 * 60_000))) {
    return { status: "error", message: "Trop de tentatives depuis cette adresse. Réessayez dans quelques minutes.", values };
  }
  if (!email || !password) {
    return { status: "error", message: "Renseignez votre email et votre mot de passe.", values };
  }

  const user = await db.user.findUnique({ where: { email } });
  const invalid: FormState = { status: "error", message: "Identifiants incorrects.", values };

  if (!user) {
    await verifyPassword(password, await getDummyHash());
    await audit("auth.login_failed", { userEmail: email, context: { reason: "unknown_email" } });
    return invalid;
  }
  if (user.disabledAt) {
    await audit("auth.login_failed", { userId: user.id, userEmail: email, context: { reason: "disabled" } });
    return { status: "error", message: "Ce compte est désactivé. Contactez le propriétaire du back-office.", values };
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000);
    return { status: "error", message: `Compte temporairement verrouillé. Réessayez dans ${minutes} min.`, values };
  }

  if (!(await verifyPassword(password, user.passwordHash))) {
    const attempts = user.failedLogins + 1;
    const locked = attempts >= MAX_ATTEMPTS;
    await db.user.update({
      where: { id: user.id },
      data: locked
        ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
        : { failedLogins: attempts },
    });
    await audit(locked ? "auth.locked" : "auth.login_failed", {
      userId: user.id,
      userEmail: email,
      context: { attempts },
    });
    if (locked) {
      return { status: "error", message: `Trop d'échecs : compte verrouillé ${LOCK_MINUTES} minutes.`, values };
    }
    const left = MAX_ATTEMPTS - attempts;
    return { ...invalid, message: `Identifiants incorrects. ${left} tentative${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""}.` };
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      failedLogins: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      // Les anciens hash bcrypt ($2y$) sont convertis au format natif à la connexion.
      ...(user.passwordHash.startsWith("$2y$") ? { passwordHash: await hashPassword(password) } : {}),
    },
  });
  await createSession(user.id, remember);
  await audit("auth.login", { userId: user.id, userEmail: user.email, context: { remember } });
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  const user = await getCurrentUser();
  await destroySession();
  if (user) await audit("auth.logout", { userId: user.id, userEmail: user.email });
  redirect("/admin/login");
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const current = await getCurrentUser();
  if (!current) redirect("/admin/login");

  const schema = z
    .object({
      currentPassword: z.string().min(1, "Requis"),
      password: z.string().max(200),
      confirm: z.string(),
    })
    .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Les deux mots de passe ne correspondent pas." })
    .refine((d) => d.password !== d.currentPassword, { path: ["password"], message: "Choisissez un mot de passe différent de l'actuel." });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error.issues) };
  const { currentPassword, password } = parsed.data;

  const policy = passwordPolicyErrors(password);
  if (policy.length) return { status: "error", errors: { password: `Il manque : ${policy.join(", ")}.` } };

  const user = await db.user.findUniqueOrThrow({ where: { id: current.id } });
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    await audit("auth.login_failed", { userId: user.id, userEmail: user.email, context: { reason: "password_change" } });
    return { status: "error", errors: { currentPassword: "Mot de passe actuel incorrect." } };
  }
  if (await isPasswordCompromised(password)) {
    return {
      status: "error",
      errors: { password: "Ce mot de passe apparaît dans des fuites de données publiques. Choisissez-en un autre." },
    };
  }

  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(password), passwordChangedAt: new Date(), forcePasswordReset: false },
    }),
    // Toutes les autres sessions sont fermées par sécurité.
    db.session.deleteMany({ where: { userId: user.id, id: { not: current.sessionId } } }),
  ]);
  await audit("auth.password_changed", { userId: user.id, userEmail: user.email });
  return { status: "success", message: "Mot de passe mis à jour. Vos autres sessions ont été fermées." };
}

export async function revokeOtherSessions() {
  const current = await getCurrentUser();
  if (!current) redirect("/admin/login");
  const { count } = await db.session.deleteMany({ where: { userId: current.id, id: { not: current.sessionId } } });
  await audit("auth.sessions_revoked", { userId: current.id, userEmail: current.email, context: { count } });
}
