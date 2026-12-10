"use server";

import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { sendNotification } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { findValidResetToken, hashResetToken, RESET_TOKEN_TTL_MINUTES } from "@/lib/auth/password-reset";
import { hashPassword, isPasswordCompromised, passwordPolicyErrors } from "@/lib/auth/password";
import { fieldErrors, type FormState } from "@/lib/form-state";

/**
 * Demande de lien de réinitialisation. La réponse est toujours la même, que l'adresse
 * existe ou non, et l'e-mail part après la réponse : impossible de deviner les comptes.
 */
export async function requestPasswordReset(_prev: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const values = { email };

  if (!(await rateLimit("admin-reset-request", 5, 15 * 60_000))) {
    return { status: "error", message: "Trop de demandes depuis cette adresse. Réessayez dans quelques minutes.", values };
  }
  if (!z.email().safeParse(email).success) {
    return { status: "error", errors: { email: "Saisissez une adresse e-mail valide." }, values };
  }

  const user = await db.user.findUnique({ where: { email }, select: { id: true, name: true, email: true, disabledAt: true } });
  if (user && !user.disabledAt) {
    const token = randomBytes(32).toString("base64url");
    await db.$transaction([
      db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
      db.passwordResetToken.create({
        data: { id: hashResetToken(token), userId: user.id, expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60_000) },
      }),
    ]);
    const url = `${process.env.APP_URL ?? "http://localhost:3100"}/admin/reset-password?token=${token}`;
    await audit("auth.reset_requested", { userId: user.id, userEmail: user.email });
    after(async () => {
      if (process.env.NODE_ENV !== "production" && !process.env.SMTP_HOST) {
        console.info(`[mail] Lien de réinitialisation pour ${user.email} : ${url}`);
      }
      await sendNotification({
        to: user.email,
        subject: "Réinitialisation de votre mot de passe",
        title: `Bonjour ${user.name},`,
        rows: [],
        body:
          `Une demande de réinitialisation du mot de passe de votre compte back-office a été faite.\n\n` +
          `Le lien ci-dessous est valable ${RESET_TOKEN_TTL_MINUTES} minutes et ne peut servir qu'une fois.\n\n` +
          `Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe reste inchangé.`,
        cta: { label: "Choisir un nouveau mot de passe", url },
      });
    });
  } else {
    await audit("auth.reset_requested", { userEmail: email, context: { reason: user ? "disabled" : "unknown_email" } });
  }

  return { status: "success", values };
}

export async function resetPassword(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await rateLimit("admin-reset", 10, 15 * 60_000))) {
    return { status: "error", message: "Trop de tentatives. Réessayez dans quelques minutes." };
  }
  const schema = z
    .object({ token: z.string().min(1), password: z.string().max(200), confirm: z.string() })
    .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Les deux mots de passe ne correspondent pas." });
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error.issues) };
  const { token, password } = parsed.data;

  const record = await findValidResetToken(token);
  if (!record) {
    return { status: "error", message: "Ce lien n'est plus valide. Demandez-en un nouveau." };
  }

  const policy = passwordPolicyErrors(password);
  if (policy.length) return { status: "error", errors: { password: `Il manque : ${policy.join(", ")}.` } };
  if (await isPasswordCompromised(password)) {
    return {
      status: "error",
      errors: { password: "Ce mot de passe apparaît dans des fuites de données publiques. Choisissez-en un autre." },
    };
  }

  const { user } = record;
  await db.$transaction([
    db.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(password),
        passwordChangedAt: new Date(),
        forcePasswordReset: false,
        failedLogins: 0,
        lockedUntil: null,
      },
    }),
    db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    // Toutes les sessions ouvertes sont fermées : seul le nouveau mot de passe donne accès.
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await audit("auth.password_reset", { userId: user.id, userEmail: user.email });
  redirect("/admin/login?reset=1");
}
