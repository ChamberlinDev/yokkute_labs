import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileUser, Handshake, Layers, Mail, ShieldAlert, TriangleAlert, Users } from "lucide-react";
import { formatDistanceToNowStrict, startOfWeek, subWeeks, format } from "date-fns";
import { fr } from "date-fns/locale";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { hasRole } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { AUDIT_ACTION_LABELS, CANDIDATURE_STATUS, DOMAIN_LABELS, MESSAGE_STATUS, NEED_LABELS, SENSITIVE_ACTIONS } from "@/lib/admin/labels";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { RequestsChart } from "@/components/admin/requests-chart";

export const metadata: Metadata = { title: "Tableau de bord" };

const WEEKS = 12;

function greeting() {
  const h = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hour12: false, timeZone: "Africa/Dakar" }).format(new Date()));
  return h < 18 ? "Bonjour" : "Bonsoir";
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const user = await guard();
  const { forbidden } = await searchParams;
  const isAdmin = hasRole(user, "ADMIN");
  const isOwner = hasRole(user, "OWNER");
  const since = startOfWeek(subWeeks(new Date(), WEEKS - 1), { weekStartsOn: 1 });

  const [
    newMessages,
    newCandidatures,
    services,
    servicesMissingEn,
    team,
    partners,
    partnersNoLogo,
    faqMissingEn,
    recentMessages,
    recentCandidatures,
    messageDates,
    candidatureDates,
    needs,
    alerts,
    settings,
  ] = await Promise.all([
    isAdmin ? db.contactMessage.count({ where: { status: "NEW" } }) : 0,
    isAdmin ? db.candidature.count({ where: { status: "NEW" } }) : 0,
    db.service.count({ where: { isPublished: true } }),
    db.service.count({ where: { titleEn: null } }),
    db.teamMember.count({ where: { isActive: true } }),
    db.partner.count({ where: { isActive: true } }),
    db.partner.count({ where: { isActive: true, logoKey: null } }),
    db.faq.count({ where: { questionEn: null } }),
    isAdmin ? db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }) : [],
    isAdmin ? db.candidature.findMany({ orderBy: { createdAt: "desc" }, take: 5 }) : [],
    isAdmin ? db.contactMessage.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }) : [],
    isAdmin ? db.candidature.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }) : [],
    isAdmin ? db.contactMessage.groupBy({ by: ["need"], _count: true, where: { createdAt: { gte: since } } }) : [],
    isOwner
      ? db.auditLog.findMany({
          where: { action: { in: SENSITIVE_ACTIONS }, createdAt: { gte: subWeeks(new Date(), 1) } },
          orderBy: { createdAt: "desc" },
          take: 5,
        })
      : [],
    getSettings(),
  ]);

  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const start = startOfWeek(subWeeks(new Date(), WEEKS - 1 - i), { weekStartsOn: 1 });
    return { start, week: format(start, "d MMM", { locale: fr }), messages: 0, candidatures: 0 };
  });
  const bucket = (date: Date) => weeks.findLast((w) => date >= w.start);
  messageDates.forEach((m) => bucket(m.createdAt) && bucket(m.createdAt)!.messages++);
  candidatureDates.forEach((c) => bucket(c.createdAt) && bucket(c.createdAt)!.candidatures++);
  const needTotal = needs.reduce((s, n) => s + n._count, 0);

  const todos = [
    servicesMissingEn > 0 && { text: `${servicesMissingEn} service(s) sans traduction anglaise`, href: "/admin/services" },
    faqMissingEn > 0 && { text: `${faqMissingEn} question(s) FAQ sans traduction anglaise`, href: "/admin/faq" },
    partnersNoLogo > 0 && { text: `${partnersNoLogo} partenaire(s) sans logo`, href: "/admin/partners" },
    partners === 0 && { text: "Aucun partenaire publié pour l'instant", href: "/admin/partners/new" },
    isAdmin && settings.partners_section_enabled !== "1" && { text: "La section Partenaires est masquée", href: "/admin/settings" },
    isAdmin && !settings.linkedin_url && { text: "Lien LinkedIn de l'entreprise non renseigné", href: "/admin/settings" },
  ].filter(Boolean) as { text: string; href: string }[];

  const kpis = [
    isAdmin && { label: "Nouveaux messages", value: newMessages, icon: Mail, href: "/admin/messages?status=NEW", accent: newMessages > 0 },
    isAdmin && { label: "Nouvelles candidatures", value: newCandidatures, icon: FileUser, href: "/admin/candidatures?status=NEW", accent: newCandidatures > 0 },
    { label: "Services publiés", value: services, icon: Layers, href: "/admin/services" },
    { label: "Partenaires actifs", value: partners, icon: Handshake, href: "/admin/partners" },
    !isAdmin && { label: "Membres affichés", value: team, icon: Users, href: "/admin/team" },
  ].filter(Boolean) as { label: string; value: number; icon: typeof Mail; href: string; accent?: boolean }[];

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={
          isAdmin && newMessages + newCandidatures > 0
            ? `${newMessages + newCandidatures} nouvelle(s) demande(s) vous attendent.`
            : "Voici l'état du site aujourd'hui."
        }
      />
      {forbidden && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-800 dark:text-amber-200">
          Votre rôle ne donne pas accès à cette page.
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            href={k.href}
            className="group rounded-2xl border bg-card p-5 shadow-xs transition-colors hover:border-brand/40"
          >
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              {k.label}
              <k.icon className="size-4" />
            </div>
            <p className="mt-3 flex items-baseline gap-2 text-3xl font-semibold tracking-tight tabular-nums">
              {k.value}
              {k.accent && <span className="size-2 rounded-full bg-brand" aria-label="À traiter" />}
            </p>
          </Link>
        ))}
      </div>

      {isAdmin && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <Panel title="Demandes reçues par semaine" description={`${WEEKS} dernières semaines`}>
            <RequestsChart data={weeks.map(({ week, messages, candidatures }) => ({ week, messages, candidatures }))} />
          </Panel>
          <Panel title="Besoins exprimés" description="Messages, même période">
            {needTotal === 0 ? (
              <p className="text-sm text-muted-foreground">Pas encore de données.</p>
            ) : (
              <ul className="grid gap-3">
                {needs
                  .sort((a, b) => b._count - a._count)
                  .slice(0, 6)
                  .map((n) => (
                    <li key={n.need} className="grid gap-1.5 text-sm">
                      <div className="flex justify-between gap-2">
                        <span className="truncate">{NEED_LABELS[n.need] ?? n.need}</span>
                        <span className="text-muted-foreground tabular-nums">{n._count}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${(n._count / needTotal) * 100}%` }} />
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </Panel>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {isAdmin && (
          <Panel
            title="Derniers messages"
            bodyClassName="p-0"
            actions={
              <Link href="/admin/messages" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                Tout voir <ArrowRight className="size-3.5" />
              </Link>
            }
          >
            <RecentList
              empty="Aucun message pour l'instant."
              items={recentMessages.map((m) => ({
                href: `/admin/messages/${m.id}`,
                title: `${m.firstName} ${m.lastName}`,
                meta: NEED_LABELS[m.need] ?? m.need,
                status: MESSAGE_STATUS[m.status],
                date: m.createdAt,
                unread: !m.readAt,
              }))}
            />
          </Panel>
        )}
        {isAdmin && (
          <Panel
            title="Dernières candidatures"
            bodyClassName="p-0"
            actions={
              <Link href="/admin/candidatures" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                Tout voir <ArrowRight className="size-3.5" />
              </Link>
            }
          >
            <RecentList
              empty="Aucune candidature pour l'instant."
              items={recentCandidatures.map((c) => ({
                href: `/admin/candidatures/${c.id}`,
                title: `${c.firstName} ${c.lastName}`,
                meta: DOMAIN_LABELS[c.domain] ?? c.domain,
                status: CANDIDATURE_STATUS[c.status],
                date: c.createdAt,
                unread: !c.reviewedAt,
              }))}
            />
          </Panel>
        )}
        <Panel title="À compléter" description="Points d'amélioration détectés sur le contenu">
          {todos.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-brand">
              <CheckCircle2 className="size-4" /> Tout est en ordre.
            </p>
          ) : (
            <ul className="grid gap-2">
              {todos.map((t) => (
                <li key={t.text}>
                  <Link href={t.href} className="flex items-center gap-2 rounded-lg p-2 text-sm transition-colors hover:bg-muted">
                    <TriangleAlert className="size-4 shrink-0 text-amber-500" /> <span className="flex-1">{t.text}</span>
                    <ArrowRight className="size-3.5 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        {isOwner && (
          <Panel
            title="Alertes de sécurité"
            description="7 derniers jours"
            actions={
              <Link href="/admin/security/logs" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
                Journal <ArrowRight className="size-3.5" />
              </Link>
            }
          >
            {alerts.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-brand">
                <CheckCircle2 className="size-4" /> Aucun événement sensible.
              </p>
            ) : (
              <ul className="grid gap-2 text-sm">
                {alerts.map((a) => (
                  <li key={a.id} className="flex items-center gap-2">
                    <ShieldAlert className="size-4 shrink-0 text-amber-500" />
                    <span className="flex-1 truncate">
                      {AUDIT_ACTION_LABELS[a.action] ?? a.action} · <span className="text-muted-foreground">{a.userEmail ?? "inconnu"}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{formatDistanceToNowStrict(a.createdAt, { locale: fr })}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}

function RecentList({
  items,
  empty,
}: {
  items: { href: string; title: string; meta: string; status: { label: string; tone: Parameters<typeof Pill>[0]["tone"] }; date: Date; unread: boolean }[];
  empty: string;
}) {
  if (items.length === 0) return <p className="p-5 text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="divide-y">
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40">
            <span className={`size-2 shrink-0 rounded-full ${i.unread ? "bg-brand" : "bg-transparent"}`} />
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-sm ${i.unread ? "font-semibold" : "font-medium"}`}>{i.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{i.meta}</span>
            </span>
            <Pill tone={i.status.tone}>{i.status.label}</Pill>
            <span className="w-14 text-right text-xs text-muted-foreground">{formatDistanceToNowStrict(i.date, { locale: fr })}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
