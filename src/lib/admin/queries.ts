import "server-only";
import type { CandidatureStatus, MessageStatus, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export const PAGE_SIZE = 20;

type Search = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseListParams(search: Search) {
  const page = Math.max(1, Number.parseInt(one(search.page), 10) || 1);
  return {
    q: one(search.q).trim().slice(0, 100),
    status: one(search.status),
    filter: one(search.filter),
    sort: one(search.sort) === "oldest" ? ("asc" as const) : ("desc" as const),
    page,
  };
}

const MESSAGE_STATUSES = ["NEW", "IN_PROGRESS", "DONE", "ARCHIVED"];
const CANDIDATURE_STATUSES = ["NEW", "REVIEWED", "SHORTLISTED", "REJECTED", "ARCHIVED"];

export function messageWhere({ q, status, filter }: ReturnType<typeof parseListParams>): Prisma.ContactMessageWhereInput {
  const where: Prisma.ContactMessageWhereInput = {};
  if (MESSAGE_STATUSES.includes(status)) where.status = status as MessageStatus;
  else where.status = { not: "ARCHIVED" };
  if (status === "all") delete where.status;
  if (filter) where.need = filter;
  if (q) {
    where.OR = ["firstName", "lastName", "email", "company", "message"].map((field) => ({
      [field]: { contains: q, mode: "insensitive" },
    }));
  }
  return where;
}

export function candidatureWhere({ q, status, filter }: ReturnType<typeof parseListParams>): Prisma.CandidatureWhereInput {
  const where: Prisma.CandidatureWhereInput = {};
  if (CANDIDATURE_STATUSES.includes(status)) where.status = status as CandidatureStatus;
  else where.status = { not: "ARCHIVED" };
  if (status === "all") delete where.status;
  if (filter) where.domain = filter;
  if (q) {
    where.OR = ["firstName", "lastName", "email", "phone", "message"].map((field) => ({
      [field]: { contains: q, mode: "insensitive" },
    }));
  }
  return where;
}

export async function messageStatusCounts() {
  const rows = await db.contactMessage.groupBy({ by: ["status"], _count: true });
  return Object.fromEntries(rows.map((r) => [r.status, r._count])) as Partial<Record<MessageStatus, number>>;
}

export async function candidatureStatusCounts() {
  const rows = await db.candidature.groupBy({ by: ["status"], _count: true });
  return Object.fromEntries(rows.map((r) => [r.status, r._count])) as Partial<Record<CandidatureStatus, number>>;
}

/** Échappe une valeur pour un CSV compatible Excel (et neutralise l'injection de formules). */
export function csvCell(value: unknown) {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(header: string[], rows: unknown[][]) {
  return "﻿" + [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
}
