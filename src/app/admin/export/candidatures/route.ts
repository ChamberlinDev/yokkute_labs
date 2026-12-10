import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { getCurrentUser, hasRole } from "@/lib/auth/session";
import { CANDIDATURE_STATUS, DOMAIN_LABELS, EXPERIENCE_LABELS } from "@/lib/admin/labels";
import { candidatureWhere, parseListParams, toCsv } from "@/lib/admin/queries";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "ADMIN")) return new NextResponse("Non autorisé", { status: 401 });
  const params = parseListParams(Object.fromEntries(request.nextUrl.searchParams));
  const rows = await db.candidature.findMany({ where: candidatureWhere(params), orderBy: { createdAt: params.sort }, take: 10_000 });
  await audit("export.csv", { userId: user.id, userEmail: user.email, targetType: "candidature", context: { count: rows.length } });

  const csv = toCsv(
    ["Date", "Prénom", "Nom", "Email", "Téléphone", "Domaine", "Expérience", "Portfolio", "CV", "Statut", "Motivation", "Note interne"],
    rows.map((c) => [
      c.createdAt.toLocaleString("fr-FR"),
      c.firstName,
      c.lastName,
      c.email,
      c.phone,
      DOMAIN_LABELS[c.domain] ?? c.domain,
      EXPERIENCE_LABELS[c.experience] ?? c.experience,
      c.portfolio,
      c.cvKey ? "Oui" : "Non",
      CANDIDATURE_STATUS[c.status].label,
      c.message,
      c.internalNote,
    ]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="candidatures-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
