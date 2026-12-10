import type { Metadata } from "next";
import { Monitor } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { fr } from "date-fns/locale";
import { db } from "@/lib/db";
import { guard } from "@/lib/admin/action";
import { PASSWORD_MAX_AGE_DAYS } from "@/lib/auth/session";
import { ROLE_LABELS } from "@/lib/admin/labels";
import { PageHeader, Panel, Pill } from "@/components/admin/ui";
import { PasswordForm } from "@/components/admin/password-form";
import { ProfileForm, RevokeOtherSessions, RevokeSession } from "./account-forms";

export const metadata: Metadata = { title: "Mon compte" };

function device(ua: string | null) {
  if (!ua) return "Appareil inconnu";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Navigateur";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return [browser, os].filter(Boolean).join(" · ");
}

const daysSince = (date: Date | null) => (date ? Math.floor((new Date().getTime() - date.getTime()) / 86_400_000) : null);

export default async function AccountPage() {
  const user = await guard();
  const sessions = await db.session.findMany({ where: { userId: user.id, expiresAt: { gt: new Date() } }, orderBy: { lastActivityAt: "desc" } });
  const age = daysSince(user.passwordChangedAt);

  return (
    <>
      <PageHeader title="Mon compte" description={`${user.email} · ${ROLE_LABELS[user.role].label}`} />
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-6">
          <Panel title="Profil">
            <ProfileForm name={user.name} />
          </Panel>
          <Panel
            title="Sessions ouvertes"
            description="Appareils actuellement connectés à votre compte."
            actions={sessions.length > 1 ? <RevokeOtherSessions /> : undefined}
            bodyClassName="p-0"
          >
            <ul className="divide-y">
              {sessions.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <Monitor className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {device(s.userAgent)} {s.id === user.sessionId && <Pill tone="brand" className="ml-1">Cet appareil</Pill>}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.ipAddress ?? "IP inconnue"} · actif il y a {formatDistanceToNowStrict(s.lastActivityAt, { locale: fr })}
                    </p>
                  </div>
                  {s.id !== user.sessionId && <RevokeSession id={s.id} />}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
        <Panel
          title="Mot de passe"
          description={
            age === null
              ? "Jamais modifié."
              : `Modifié il y a ${age} jour${age > 1 ? "s" : ""} — renouvellement requis tous les ${PASSWORD_MAX_AGE_DAYS} jours.`
          }
        >
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
