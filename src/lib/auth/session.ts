import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import type { UserRole } from "@/generated/prisma/client";
import { clientIp, clientUserAgent } from "@/lib/rate-limit";

export const SESSION_COOKIE = "yk_session";
const IDLE_TIMEOUT_MS = Number(process.env.ADMIN_IDLE_TIMEOUT_MINUTES ?? 30) * 60_000;
const SESSION_TTL_MS = 12 * 60 * 60_000; // 12 h
const REMEMBER_TTL_MS = 14 * 24 * 60 * 60_000; // 14 jours
export const PASSWORD_MAX_AGE_DAYS = Number(process.env.ADMIN_PASSWORD_MAX_AGE_DAYS ?? 90);

const ROLE_RANK: Record<UserRole, number> = { EDITOR: 1, ADMIN: 2, OWNER: 3 };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string, remember: boolean) {
  const token = randomBytes(32).toString("base64url");
  const ttl = remember ? REMEMBER_TTL_MS : SESSION_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl);
  await db.session.create({
    data: {
      id: hashToken(token),
      userId,
      expiresAt,
      ipAddress: await clientIp(),
      userAgent: await clientUserAgent(),
    },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: remember ? expiresAt : undefined,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: hashToken(token) } });
  store.delete(SESSION_COOKIE);
}

/** Utilisateur connecté (mémoïsé par requête) ou null. */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const id = hashToken(token);
  const session = await db.session.findUnique({ where: { id }, include: { user: true } });
  if (!session) return null;

  const now = Date.now();
  const idle = now - session.lastActivityAt.getTime() > IDLE_TIMEOUT_MS;
  if (session.expiresAt.getTime() < now || idle || session.user.disabledAt) {
    await db.session.delete({ where: { id } }).catch(() => {});
    return null;
  }
  // On ne réécrit l'activité qu'une fois par minute pour limiter les écritures.
  if (now - session.lastActivityAt.getTime() > 60_000) {
    await db.session.update({ where: { id }, data: { lastActivityAt: new Date() } }).catch(() => {});
  }
  const { passwordHash: _omit, ...user } = session.user;
  return { ...user, sessionId: id };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export function hasRole(user: { role: UserRole }, min: UserRole) {
  return ROLE_RANK[user.role] >= ROLE_RANK[min];
}

/** Protège une page ou une action serveur. Redirige vers la connexion si besoin. */
export async function requireUser(min: UserRole = "EDITOR") {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!hasRole(user, min)) redirect("/admin?forbidden=1");
  return user;
}

export function mustRotatePassword(user: { forcePasswordReset: boolean; passwordChangedAt: Date | null }) {
  if (user.forcePasswordReset) return true;
  if (!user.passwordChangedAt) return true;
  return Date.now() - user.passwordChangedAt.getTime() > PASSWORD_MAX_AGE_DAYS * 86_400_000;
}
