/**
 * Import des données de l'ancien site vers la nouvelle base.
 *
 *   LEGACY_DATABASE_URL=postgres://… \
 *   LEGACY_PUBLIC_DIR=/chemin/vers/ancien-site/public \     (contient uploads/services, uploads/partners…)
 *   LEGACY_STORAGE_DIR=/chemin/vers/ancien-site/storage/app \(contient private/candidatures/cv ou candidatures/cv)
 *   pnpm import:legacy [--dry-run]
 *
 * - Idempotent : chaque ligne reçoit un identifiant stable « legacy-<table>-<id> », relancer le script ne crée pas de doublon.
 * - Les fichiers (photos, logos, CV) sont copiés dans MinIO ; les CV vont dans le bucket privé.
 * - Les mots de passe administrateurs restent valides (anciens hash bcrypt $2y$ convertis à la première connexion).
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { CreateBucketCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type CandidatureStatus, type MessageStatus } from "../src/generated/prisma/client";

const dryRun = process.argv.includes("--dry-run");
const legacyUrl = process.env.LEGACY_DATABASE_URL;
if (!legacyUrl) {
  console.error("LEGACY_DATABASE_URL manquant.");
  process.exit(1);
}
const publicDir = process.env.LEGACY_PUBLIC_DIR;
const storageDir = process.env.LEGACY_STORAGE_DIR;

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const legacy = new pg.Client({ connectionString: legacyUrl });
const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION ?? "us-east-1",
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY ?? "", secretAccessKey: process.env.S3_SECRET_KEY ?? "" },
});
const BUCKET = { public: process.env.S3_BUCKET_PUBLIC ?? "yokkute-public", private: process.env.S3_BUCKET_PRIVATE ?? "yokkute-private" };

const report: Record<string, { imported: number; skipped: number }> = {};
const count = (table: string, ok: boolean) => {
  report[table] ??= { imported: 0, skipped: 0 };
  report[table][ok ? "imported" : "skipped"]++;
};
const warnings: string[] = [];

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

async function ensureBuckets() {
  for (const name of Object.values(BUCKET)) {
    try {
      await s3.send(new HeadBucketCommand({ Bucket: name }));
    } catch {
      await s3.send(new CreateBucketCommand({ Bucket: name }));
    }
  }
}

/** Copie un fichier de l'ancien serveur vers MinIO et renvoie sa clé (null si introuvable). */
async function copyFile(relative: string | null, candidates: (string | undefined)[], bucket: "public" | "private", folder: string) {
  if (!relative) return null;
  const file = candidates
    .filter(Boolean)
    .map((base) => path.join(base!, relative))
    .find((p) => existsSync(p));
  if (!file) {
    warnings.push(`Fichier introuvable : ${relative}`);
    return null;
  }
  const ext = path.extname(file).toLowerCase();
  const key = `${folder}/${randomUUID()}${ext}`;
  if (!dryRun) {
    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET[bucket],
        Key: key,
        Body: readFileSync(file),
        ContentType: MIME[ext] ?? "application/octet-stream",
      }),
    );
  }
  return key;
}

const publicFile = (rel: string | null, folder: string) => copyFile(rel, [publicDir], "public", folder);

// Icônes Bootstrap Icons de l'ancien site → icônes Lucide
const ICONS: Record<string, string> = {
  "bi-search": "clipboard-check",
  "bi-compass": "lightbulb",
  "bi-broadcast-pin": "globe",
  "bi-gear-wide-connected": "workflow",
  "bi-cpu-fill": "bot",
  "bi-mortarboard-fill": "graduation-cap",
  "bi-bar-chart-line-fill": "chart-column",
};

const CATEGORIES: Record<string, "STRATEGY" | "DIGITAL" | "DATA_AI"> = {
  "audit-numerique": "STRATEGY",
  "conseil-strategique": "STRATEGY",
  formation: "STRATEGY",
  "referencement-presence-digitale": "DIGITAL",
  "integration-numerique": "DIGITAL",
  "integration-ia": "DATA_AI",
  "big-data-business-intelligence": "DATA_AI",
};

const asArray = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
};

async function tableExists(name: string) {
  const { rows } = await legacy.query("select to_regclass($1) as t", [`public.${name}`]);
  return rows[0]?.t !== null;
}

async function rows<T>(table: string, order = "id") {
  if (!(await tableExists(table))) {
    warnings.push(`Table absente dans l'ancienne base : ${table}`);
    return [] as T[];
  }
  return (await legacy.query(`select * from ${table} order by ${order}`)).rows as T[];
}

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

async function importUsers() {
  const users = await rows<Row>("users");
  const admins = users.filter((u) => u.is_admin === undefined || u.is_admin);
  for (const [index, u] of admins.entries()) {
    const email = String(u.email).toLowerCase();
    const exists = await db.user.findUnique({ where: { email } });
    if (exists) {
      count("users", false);
      continue;
    }
    if (!dryRun) {
      await db.user.create({
        data: {
          id: `legacy-user-${u.id}`,
          name: u.name,
          email,
          passwordHash: u.password,
          // Le premier administrateur historique devient propriétaire ; les autres restent administrateurs.
          role: index === 0 ? "OWNER" : "ADMIN",
          passwordChangedAt: u.password_changed_at,
          forcePasswordReset: Boolean(u.force_password_reset),
          lastLoginAt: u.last_admin_login_at,
          disabledAt: u.admin_disabled_at,
          createdAt: u.created_at ?? undefined,
        },
      });
    }
    count("users", true);
  }
}

async function importServices() {
  for (const s of await rows<Row>("services", "order_column, id")) {
    const data = {
      icon: ICONS[s.icon] ?? "sparkles",
      category: CATEGORIES[s.slug] ?? ("STRATEGY" as const),
      titleFr: s.title,
      titleEn: s.title_en,
      badgeFr: s.badge,
      badgeEn: s.badge_en,
      descriptionFr: s.description,
      descriptionEn: s.description_en,
      audienceFr: s.audience,
      audienceEn: s.audience_en,
      deliverablesFr: asArray(s.deliverables),
      deliverablesEn: asArray(s.deliverables_en),
      position: s.order_column ?? 0,
      isPublished: Boolean(s.is_published),
    };
    if (!dryRun) {
      const imageKey = await publicFile(s.image_path, "services");
      // Les services existants (créés par le seed) sont mis à jour avec le contenu réel de production.
      await db.service.upsert({
        where: { slug: s.slug },
        create: { slug: s.slug, ...data, imageKey },
        update: { ...data, ...(imageKey ? { imageKey } : {}) },
      });
    }
    count("services", true);
  }
}

async function importTeam() {
  for (const m of await rows<Row>("team_members", "order_column, id")) {
    const id = `legacy-team-${m.id}`;
    // L'équipe actuelle est déjà créée par le seed : on ignore les membres présents sous le même nom.
    const sameName = await db.teamMember.findFirst({ where: { name: { equals: m.name, mode: "insensitive" } } });
    if (sameName || (await db.teamMember.findUnique({ where: { id } }))) {
      count("team_members", false);
      continue;
    }
    if (!dryRun) {
      await db.teamMember.create({
        data: {
          id,
          name: m.name,
          roleFr: m.role,
          roleEn: m.role_en,
          bioFr: m.bio,
          bioEn: m.bio_en,
          linkedinUrl: m.linkedin_url,
          imageKey: await publicFile(m.image_path, "team"),
          position: m.order_column ?? 0,
          isActive: Boolean(m.is_active),
          createdAt: m.created_at ?? undefined,
        },
      });
    }
    count("team_members", true);
  }
}

async function importPartners() {
  for (const p of await rows<Row>("partners", "order_column, id")) {
    const id = `legacy-partner-${p.id}`;
    if (await db.partner.findUnique({ where: { id } })) {
      count("partners", false);
      continue;
    }
    if (!dryRun) {
      await db.partner.create({
        data: {
          id,
          name: p.name,
          websiteUrl: p.website_url,
          logoKey: await publicFile(p.logo_path, "partners"),
          position: p.order_column ?? 0,
          isActive: Boolean(p.is_active),
          createdAt: p.created_at ?? undefined,
        },
      });
    }
    count("partners", true);
  }
}

const MESSAGE_STATUS: Record<string, MessageStatus> = { new: "NEW", in_progress: "IN_PROGRESS", done: "DONE", archived: "ARCHIVED" };
const CANDIDATURE_STATUS: Record<string, CandidatureStatus> = {
  new: "NEW",
  reviewed: "REVIEWED",
  shortlisted: "SHORTLISTED",
  rejected: "REJECTED",
  archived: "ARCHIVED",
};

async function importMessages() {
  for (const m of await rows<Row>("contact_messages")) {
    const id = `legacy-message-${m.id}`;
    if (await db.contactMessage.findUnique({ where: { id } })) {
      count("contact_messages", false);
      continue;
    }
    if (!dryRun) {
      await db.contactMessage.create({
        data: {
          id,
          firstName: m.prenom,
          lastName: m.nom,
          email: m.email,
          whatsapp: m.whatsapp,
          company: m.entreprise,
          need: m.besoin,
          orientationRequested: Boolean(m.orientation_requested),
          message: m.message,
          status: MESSAGE_STATUS[m.status] ?? "NEW",
          readAt: m.read_at,
          createdAt: m.created_at ?? undefined,
        },
      });
    }
    count("contact_messages", true);
  }
}

async function importCandidatures() {
  for (const c of await rows<Row>("candidatures")) {
    const id = `legacy-candidature-${c.id}`;
    if (await db.candidature.findUnique({ where: { id } })) {
      count("candidatures", false);
      continue;
    }
    let cvKey: string | null = null;
    if (c.cv_path && !dryRun) {
      // Selon la version de l'ancien site, les CV sont dans storage/app/private ou storage/app.
      cvKey = await copyFile(c.cv_path, [storageDir && path.join(storageDir, "private"), storageDir], "private", "cv");
    }
    if (!dryRun) {
      await db.candidature.create({
        data: {
          id,
          firstName: c.prenom,
          lastName: c.nom,
          email: c.email,
          phone: c.telephone,
          domain: c.domaine,
          experience: c.experience,
          portfolio: c.portfolio,
          message: c.message,
          cvKey,
          cvName: cvKey ? `CV-${c.nom}.pdf` : null,
          status: CANDIDATURE_STATUS[c.status] ?? "NEW",
          reviewedAt: c.reviewed_at,
          createdAt: c.created_at ?? undefined,
        },
      });
    }
    count("candidatures", true);
  }
}

async function importSettings() {
  const { SETTING_DEFAULTS } = await import("../src/lib/settings-defaults");
  for (const s of await rows<Row>("site_settings")) {
    if (s.key === "logo_path") {
      const key = dryRun ? null : await publicFile(s.value, "brand");
      if (key) await db.siteSetting.upsert({ where: { key: "logo_key" }, create: { key: "logo_key", value: key }, update: { value: key } });
      count("site_settings", !!key);
      continue;
    }
    if (!(s.key in SETTING_DEFAULTS) || s.value === null) {
      count("site_settings", false);
      continue;
    }
    if (!dryRun) await db.siteSetting.upsert({ where: { key: s.key }, create: { key: s.key, value: s.value }, update: { value: s.value } });
    count("site_settings", true);
  }
}

async function importAudit() {
  for (const a of await rows<Row>("admin_audit_logs")) {
    const id = `legacy-audit-${a.id}`;
    if (await db.auditLog.findUnique({ where: { id } })) {
      count("admin_audit_logs", false);
      continue;
    }
    if (!dryRun) {
      const user = a.user_email ? await db.user.findUnique({ where: { email: String(a.user_email).toLowerCase() } }) : null;
      await db.auditLog.create({
        data: {
          id,
          userId: user?.id ?? null,
          userEmail: a.user_email,
          action: `legacy.${a.action}`,
          ipAddress: a.ip_address,
          userAgent: a.user_agent,
          targetType: a.target_type,
          targetId: a.target_id ? String(a.target_id) : null,
          context: a.context ?? undefined,
          createdAt: a.created_at ?? undefined,
        },
      });
    }
    count("admin_audit_logs", true);
  }
}

async function main() {
  await legacy.connect();
  if (!dryRun) await ensureBuckets();
  console.log(dryRun ? "Simulation (aucune écriture)…" : "Import en cours…");
  await importUsers();
  await importServices();
  await importTeam();
  await importPartners();
  await importMessages();
  await importCandidatures();
  await importSettings();
  await importAudit();
  console.table(report);
  if (warnings.length) console.warn(`\n${warnings.length} avertissement(s) :\n- ${warnings.join("\n- ")}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await legacy.end();
    await db.$disconnect();
  });
