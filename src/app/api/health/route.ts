import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Sonde de santé (Docker / reverse proxy) : vérifie aussi l'accès à la base. */
export async function GET() {
  try {
    await db.$queryRaw`select 1`;
    return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ status: "degraded" }, { status: 503 });
  }
}
