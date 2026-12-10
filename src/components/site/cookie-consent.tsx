"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

/**
 * Consentement aux cookies de mesure d'audience (Google Analytics).
 * Rien n'est chargé chez Google tant que le visiteur n'a pas accepté.
 * Le choix est conservé 6 mois dans le navigateur, puis redemandé.
 */
const STORAGE_KEY = "yk-consent";
const OPEN_EVENT = "yk:open-consent";
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 182;

type Choice = "granted" | "denied";

function readChoice(): Choice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { value, at } = JSON.parse(raw) as { value: Choice; at: number };
    if (Date.now() - at > MAX_AGE_MS) return null;
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function saveChoice(value: Choice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ value, at: Date.now() }));
  } catch {
    // Stockage indisponible (navigation privée stricte) : le bandeau sera simplement redemandé.
  }
}

/** Supprime les cookies Google Analytics (_ga, _ga_XXXX) sur le domaine courant et ses parents. */
function clearAnalyticsCookies() {
  const parts = location.hostname.split(".");
  const domains = parts.map((_, i) => parts.slice(i).join(".")).filter((d) => d.includes("."));
  for (const name of document.cookie.split(";").map((c) => c.split("=")[0].trim())) {
    if (!name.startsWith("_ga") && name !== "_gid") continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    for (const d of domains) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${d}`;
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function loadAnalytics(id: string) {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

/** Lien du pied de page pour revoir son choix à tout moment. */
export function CookieSettingsLink({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="hover:text-foreground">
      {label}
    </button>
  );
}

export function CookieConsent({
  measurementId,
  track,
  t,
  privacyHref,
}: {
  measurementId: string;
  /** Faux hors production : le bandeau s'affiche mais rien n'est envoyé à Google. */
  track: boolean;
  t: Dictionary["consent"];
  privacyHref: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const choice = readChoice();
    if (choice === "granted" && track) loadAnalytics(measurementId);
    // Léger délai : le bandeau n'apparaît pas pendant le chargement de la page.
    const timer = choice === null ? window.setTimeout(() => setOpen(true), 600) : undefined;
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(OPEN_EVENT, reopen);
    };
  }, [measurementId, track]);

  const decide = useCallback(
    (value: Choice) => {
      const previous = readChoice();
      saveChoice(value);
      setOpen(false);
      if (value === "granted") {
        if (track) loadAnalytics(measurementId);
      } else {
        clearAnalyticsCookies();
        // Google Analytics déjà chargé : on recharge la page pour l'arrêter complètement.
        if (previous === "granted" && window.gtag) location.reload();
      }
    },
    [measurementId, track],
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t.title}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border bg-background p-5 shadow-2xl sm:inset-x-auto sm:left-6 sm:bottom-6"
    >
      <div className="flex gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Cookie className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">{t.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t.text}{" "}
            <Link href={privacyHref} className="font-medium text-foreground underline underline-offset-4">
              {t.learnMore}
            </Link>
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={() => decide("denied")}>
          {t.decline}
        </Button>
        <Button onClick={() => decide("granted")}>{t.accept}</Button>
      </div>
    </div>
  );
}
