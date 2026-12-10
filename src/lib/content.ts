import "server-only";
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { pick, type Locale } from "@/lib/i18n/config";
import { mediaUrl } from "@/lib/storage";

/** Tag de cache unique invalidé à chaque modification de contenu depuis l'admin. */
export const CONTENT_TAG = "content";

const cached = <T,>(key: string, fn: () => Promise<T>) => unstable_cache(fn, [key], { tags: [CONTENT_TAG] });

const servicesQuery = cached("services", () =>
  db.service.findMany({ where: { isPublished: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
);
const teamQuery = cached("team", () =>
  db.teamMember.findMany({ where: { isActive: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
);
const partnersQuery = cached("partners", () =>
  db.partner.findMany({ where: { isActive: true }, orderBy: [{ isFeatured: "desc" }, { position: "asc" }, { name: "asc" }] }),
);
const faqsQuery = cached("faqs", () =>
  db.faq.findMany({ where: { isPublished: true }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
);

export async function getServices(locale: Locale) {
  return (await servicesQuery()).map((s) => ({
    id: s.id,
    slug: s.slug,
    icon: s.icon,
    category: s.category,
    title: pick(locale, s.titleFr, s.titleEn)!,
    badge: pick(locale, s.badgeFr, s.badgeEn) ?? null,
    description: pick(locale, s.descriptionFr, s.descriptionEn)!,
    audience: pick(locale, s.audienceFr, s.audienceEn) ?? null,
    deliverables: pick(locale, s.deliverablesFr, s.deliverablesEn) ?? [],
    image: mediaUrl(s.imageKey),
  }));
}
export type PublicService = Awaited<ReturnType<typeof getServices>>[number];

export async function getTeam(locale: Locale) {
  return (await teamQuery()).map((m) => ({
    id: m.id,
    name: m.name,
    role: pick(locale, m.roleFr, m.roleEn)!,
    bio: pick(locale, m.bioFr, m.bioEn) ?? null,
    image: mediaUrl(m.imageKey),
    linkedinUrl: m.linkedinUrl,
  }));
}
export type PublicTeamMember = Awaited<ReturnType<typeof getTeam>>[number];

export async function getPartners(locale: Locale) {
  return (await partnersQuery()).map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    logo: mediaUrl(p.logoKey),
    websiteUrl: p.websiteUrl,
    description: pick(locale, p.descriptionFr, p.descriptionEn) ?? null,
    isFeatured: p.isFeatured,
  }));
}
export type PublicPartner = Awaited<ReturnType<typeof getPartners>>[number];

export async function getFaqs(locale: Locale) {
  return (await faqsQuery()).map((f) => ({
    id: f.id,
    question: pick(locale, f.questionFr, f.questionEn)!,
    answer: pick(locale, f.answerFr, f.answerEn)!,
  }));
}
