import "server-only";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { UserRole } from "@/generated/prisma/client";
import { mustRotatePassword, requireUser } from "@/lib/auth/session";
import { CONTENT_TAG } from "@/lib/content";

/** Vérifie la session et le rôle d'une page ou d'une action d'administration. */
export async function guard(min: UserRole = "EDITOR") {
  const user = await requireUser(min);
  if (mustRotatePassword(user)) redirect("/admin/password");
  return user;
}

/** Invalide le cache du site public après une modification de contenu. */
export function refreshSite() {
  updateTag(CONTENT_TAG);
}

export const str = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};
export const nullable = (form: FormData, key: string) => str(form, key) || null;
export const bool = (form: FormData, key: string) => ["on", "1", "true"].includes(str(form, key));
export const lines = (form: FormData, key: string) =>
  str(form, key)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Fichier envoyé non vide, sinon null. */
export function fileOf(form: FormData, key: string) {
  const value = form.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

export function normalizeUrl(value: string | null) {
  if (!value) return null;
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}
