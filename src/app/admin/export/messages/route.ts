import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { getCurrentUser, hasRole } from "@/lib/auth/session";
import { MESSAGE_STATUS, NEED_LABELS } from "@/lib/admin/labels";
import { messageWhere, parseListParams, toCsv } from "@/lib/admin/queries";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !hasRole(user, "ADMIN")) return new NextResponse("Non autorisé", { status: 401 });
  const params = parseListParams(Object.fromEntries(request.nextUrl.searchParams));
  const rows = await db.contactMessage.findMany({ where: messageWhere(params), orderBy: { createdAt: params.sort }, take: 10_000 });
  await audit("export.csv", { userId: user.id, userEmail: user.email, targetType: "message", context: { count: rows.length } });

  const csv = toCsv(
    ["Date", "Prénom", "Nom", "Email", "WhatsApp", "Entreprise", "Besoin", "Statut", "Message", "Note interne"],
    rows.map((m) => [
      m.createdAt.toLocaleString("fr-FR"),
      m.firstName,
      m.lastName,
      m.email,
      m.whatsapp,
      m.company,
      NEED_LABELS[m.need] ?? m.need,
      MESSAGE_STATUS[m.status].label,
      m.message,
      m.internalNote,
    ]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="messages-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
