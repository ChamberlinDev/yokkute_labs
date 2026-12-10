"use client";

import { useActionState, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormField, Honeypot, NativeSelect, TextArea, TextInput } from "@/components/shared/form-controls";
import { FormSuccess } from "@/components/site/form-success";
import { submitContact } from "@/app/[locale]/actions";
import { initialFormState } from "@/lib/form-state";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

const SERVICE_TO_NEED: Record<string, string> = {
  "audit-numerique": "audit",
  "conseil-strategique": "conseil",
  "referencement-presence-digitale": "referencement",
  "integration-numerique": "integration",
  "integration-ia": "ia",
  formation: "formation",
  "big-data-business-intelligence": "bigdata",
};

export function ContactForm({ locale, t, sendingLabel }: { locale: Locale; t: Dictionary["contact"]["form"]; sendingLabel: string }) {
  const [state, action, pending] = useActionState(submitContact, initialFormState);
  const [formKey, setFormKey] = useState(0);
  // Le message de succès reste affiché jusqu'à ce que l'utilisateur choisisse d'envoyer une autre demande.
  const [dismissedState, setDismissedState] = useState<typeof state | null>(null);
  const params = useSearchParams();
  const preset = params.get("besoin") ?? SERVICE_TO_NEED[params.get("service") ?? ""] ?? "";

  useEffect(() => {
    if (state.status === "error" && state.message) toast.error(state.message);
  }, [state]);

  if (state.status === "success" && dismissedState !== state) {
    return (
      <FormSuccess
        title={t.successTitle}
        message={t.success}
        again={t.sendAnother}
        onReset={() => {
          setDismissedState(state);
          setFormKey((k) => k + 1);
        }}
      />
    );
  }

  const v = state.status === "error" ? (state.values ?? {}) : {};
  const e = state.status === "error" ? (state.errors ?? {}) : {};
  const field = (name: string) => ({
    id: `contact-${name}`,
    name,
    invalid: !!e[name],
    "aria-describedby": e[name] ? `contact-${name}-error` : undefined,
  });

  return (
    <form key={formKey} action={action} className="relative grid gap-5" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-firstName" label={t.firstName} required error={e.firstName}>
          <TextInput {...field("firstName")} placeholder={t.firstNamePlaceholder} defaultValue={v.firstName} autoComplete="given-name" required />
        </FormField>
        <FormField id="contact-lastName" label={t.lastName} required error={e.lastName}>
          <TextInput {...field("lastName")} placeholder={t.lastNamePlaceholder} defaultValue={v.lastName} autoComplete="family-name" required />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-email" label={t.email} required error={e.email}>
          <TextInput {...field("email")} type="email" placeholder={t.emailPlaceholder} defaultValue={v.email} autoComplete="email" required />
        </FormField>
        <FormField id="contact-whatsapp" label={t.whatsapp} error={e.whatsapp}>
          <TextInput {...field("whatsapp")} type="tel" placeholder={t.whatsappPlaceholder} defaultValue={v.whatsapp} autoComplete="tel" />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-company" label={t.company} error={e.company}>
          <TextInput {...field("company")} placeholder={t.companyPlaceholder} defaultValue={v.company} autoComplete="organization" />
        </FormField>
        <FormField id="contact-need" label={t.need} required error={e.need} hint={t.needHint}>
          <NativeSelect {...field("need")} defaultValue={v.need ?? preset} required>
            <option value="" disabled>
              {t.needPlaceholder}
            </option>
            {Object.entries(t.needs).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </div>
      <FormField id="contact-message" label={t.message} required error={e.message}>
        <TextArea {...field("message")} placeholder={t.messagePlaceholder} defaultValue={v.message} rows={6} required minLength={20} />
      </FormField>
      <p className="text-xs leading-relaxed text-muted-foreground">{t.note}</p>
      <Button type="submit" size="lg" disabled={pending} className="h-12 rounded-xl text-[15px]">
        {pending ? <Spinner /> : <Send />}
        {t.submit}
      </Button>
      <span className="sr-only" aria-live="polite">
        {pending ? sendingLabel : ""}
      </span>
    </form>
  );
}
