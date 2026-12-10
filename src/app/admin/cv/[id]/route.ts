import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { getFile } from "@/lib/storage";
import { getCurrentUser, hasRole } from "@/lib/auth/session";

/** Téléchargement d'un CV (bucket privé), réservé aux administrateurs et journalisé. */
export async function GET(_request: Request, { params }: RouteContext<"/admin/cv/[id]">) {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "ADMIN")) return new NextResponse("Non autorisé", { status: 401 });
  const { id } = await params;
  const candidature = await db.candidature.findUnique({ where: { id } });
  if (!candidature?.cvKey) return new NextResponse("Introuvable", { status: 404 });

  const file = await getFile("private", candidature.cvKey);
  if (!file.Body) return new NextResponse("Introuvable", { status: 404 });
  await audit("candidature.cv_downloaded", { userId: user.id, userEmail: user.email, targetType: "candidature", targetId: id });

  const filename = (candidature.cvName ?? `CV-${candidature.lastName}.pdf`).replace(/[^\w.\- ]+/g, "_");
  return new NextResponse(file.Body.transformToWebStream(), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(candidature.cvName ?? filename)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}
