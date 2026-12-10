import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";

export const RESET_TOKEN_TTL_MINUTES = 30;

export const hashResetToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Jeton de réinitialisation valide (non expiré, non utilisé, compte actif) ou null. */
export async function findValidResetToken(token: string) {
  if (!token || token.length > 100) return null;
  const record = await db.passwordResetToken.findUnique({
    where: { id: hashResetToken(token) },
    include: { user: { select: { id: true, email: true, name: true, disabledAt: true } } },
  });
  if (!record || record.usedAt || record.expiresAt < new Date() || record.user.disabledAt) return null;
  return record;
}
