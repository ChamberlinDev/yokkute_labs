import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, KeyRound, Lock, MonitorSmartphone, ShieldAlert } from "lucide-react";
import { formatDistanceToNowStrict, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { PASSWORD_MAX_AGE_DAYS } from "@/lib/auth/session";
import { AUDIT_ACTION_LABELS, ROLE_LABELS, SENSITIVE_ACTIONS } from "@/lib/admin/labels";
import { initials } from "@/lib/format";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { NewUserButton, UserMenu } from "@/components/admin/user-admin";

export const metadata: Metadata = { title: "Sécurité & comptes" };

export default async function SecurityPage() {
  const me = await guard("OWNER");
  const now = new Date();
  const [users, sessions, failed24h, alerts] = await Promise.all([
    db.user.findMany({ orderBy: [{ disabledAt: "asc" }, { createdAt: "asc" }], include: { _count: { select: { sessions: true } } } }),
    db.session.count({ where: { expiresAt: { gt: now } } }),
    db.auditLog.count({ where: { action: { in: ["auth.login_failed", "auth.locked"] }, createdAt: { gte: subDays(now, 1) } } }),
    db.auditLog.findMany({ where: { action: { in: SENSITIVE_ACTIONS } }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const locked = users.filter((u) => u.lockedUntil && u.lockedUntil > now).length;
  const expiring = users.filter(
    (u) => !u.disabledAt && (!u.passwordChangedAt || now.getTime() - u.passwordChangedAt.getTime() > PASSWORD_MAX_AGE_DAYS * 86_400_000),
  ).length;

  const stats = [
    { label: "Sessions actives", value: sessions, icon: MonitorSmartphone },
    { label: "Échecs de connexion (24 h)", value: failed24h, icon: ShieldAlert, warn: failed24h >= 5 },
    { label: "Comptes verrouillés", value: locked, icon: Lock, warn: locked > 0 },
    { label: "Mots de passe à renouveler", value: expiring, icon: KeyRound, warn: expiring > 0 },
  ];

  return (
    <>
      <PageHeader
        title="Sécurité & comptes"
        description={`Comptes d'administration, rôles et alertes. Politique : 12 caractères minimum, verrouillage après 5 échecs, renouvellement tous les ${PASSWORD_MAX_AGE_DAYS} jours.`}
        actions={<NewUserButton />}
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-4 shadow-xs">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              {s.label} <s.icon className={s.warn ? "size-4 text-amber-500" : "size-4"} />
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{s.value}</p>
          </div>
        ))}
      </div>

      <Panel title="Comptes" className="mt-6" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/30 text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-2.5 font-medium">Utilisateur</th>
                <th className="px-3 py-2.5 font-medium">Rôle</th>
                <th className="px-3 py-2.5 font-medium">État</th>
                <th className="px-3 py-2.5 font-medium">Dernière connexion</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => {
                const isLocked = !!u.lockedUntil && u.lockedUntil > now;
                return (
                  <tr key={u.id} className={u.disabledAt ? "opacity-60" : undefined}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">{initials(u.name)}</span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{u.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Pill tone={u.role === "OWNER" ? "brand" : "neutral"}>{ROLE_LABELS[u.role].label}</Pill>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {u.disabledAt ? (
                          <Pill tone="muted">Désactivé</Pill>
                        ) : isLocked ? (
                          <Pill tone="danger">Verrouillé</Pill>
                        ) : (
                          <Pill tone="brand">Actif</Pill>
                        )}
                        {u.forcePasswordReset && <Pill tone="warning">Mot de passe à définir</Pill>}
                        {u._count.sessions > 0 && !u.disabledAt && (
                          <Pill tone="info">
                            {u._count.sessions} session{u._count.sessions > 1 ? "s" : ""}
                          </Pill>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">
                      {u.lastLoginAt ? `il y a ${formatDistanceToNowStrict(u.lastLoginAt, { locale: fr })}` : "Jamais"}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <UserMenu
                        user={{ id: u.id, email: u.email, role: u.role, disabled: !!u.disabledAt, locked: isLocked, isSelf: u.id === me.id }}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Événements sensibles récents"
        className="mt-6"
        bodyClassName="p-0"
        actions={
          <Link href="/admin/security/logs" className="inline-flex items-center gap-1 text-sm text-brand hover:underline">
            Journal complet <ArrowRight className="size-3.5" />
          </Link>
        }
      >
        {alerts.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">Aucun événement.</p>
        ) : (
          <ul className="divide-y text-sm">
            {alerts.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-5 py-2.5">
                <ShieldAlert className="size-4 shrink-0 text-amber-500" />
                <span className="flex-1 truncate">
                  <span className="font-medium">{AUDIT_ACTION_LABELS[a.action] ?? a.action}</span>
                  <span className="text-muted-foreground"> · {a.userEmail ?? "inconnu"} · {a.ipAddress ?? "IP inconnue"}</span>
                </span>
                <time className="text-xs text-muted-foreground">{a.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}</time>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
