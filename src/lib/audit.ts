import "server-only";
import { db } from "@/lib/db";
import { clientIp, clientUserAgent } from "@/lib/rate-limit";
import type { Prisma } from "@/generated/prisma/client";

/** Journal d'audit des actions sensibles de l'administration. */
export async function audit(
  action: string,
  data: {
    userId?: string | null;
    userEmail?: string | null;
    targetType?: string;
    targetId?: string;
    context?: Prisma.InputJsonValue;
  } = {},
) {
  try {
    await db.auditLog.create({
      data: {
        action,
        userId: data.userId ?? null,
        userEmail: data.userEmail ?? null,
        targetType: data.targetType,
        targetId: data.targetId,
        context: data.context,
        ipAddress: await clientIp(),
        userAgent: await clientUserAgent(),
      },
    });
  } catch (error) {
    console.error("[audit] écriture impossible", action, error);
  }
}
