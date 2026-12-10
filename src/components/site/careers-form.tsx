"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { FileText, Send, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormField, Honeypot, NativeSelect, TextArea, TextInput } from "@/components/shared/form-controls";
import { FormSuccess } from "@/components/site/form-success";
import { submitCandidature } from "@/app/[locale]/actions";
import { initialFormState } from "@/lib/form-state";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const MAX = 10 * 1024 * 1024;

export function CareersForm({
  locale,
  t,
  cvError,
  sendingLabel,
}: {
  locale: Locale;
  t: Dictionary["careers"]["form"];
  cvError: string;
  sendingLabel: string;
}) {
  const [state, action, pending] = useActionState(submitCandidature, initialFormState);
  const [formKey, setFormKey] = useState(0);
  // Le message de succès reste affiché jusqu'à ce que l'utilisateur choisisse d'envoyer une autre demande.
  const [dismissedState, setDismissedState] = useState<typeof state | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [localError, setLocalError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.status === "error" && state.message) toast.error(state.message);
  }, [state]);

  const pick = (f: File | undefined | null) => {
    setLocalError(undefined);
    if (!f) return setFile(null);
    if (f.type !== "application/pdf" || f.size > MAX) {
      setLocalError(cvError);
      if (inputRef.current) inputRef.current.value = "";
      return setFile(null);
    }
    setFile(f);
    // Synchronise l'input natif (cas du glisser-déposer).
    if (inputRef.current) {
      const dt = new DataTransfer();
      dt.items.add(f);
      inputRef.current.files = dt.files;
    }
  };

  if (state.status === "success" && dismissedState !== state) {
    return (
      <FormSuccess
        title={t.successTitle}
        message={t.success}
        again={t.sendAnother}
        onReset={() => {
          setDismissedState(state);
          setFile(null);
          setFormKey((k) => k + 1);
        }}
      />
    );
  }

  const v = state.status === "error" ? (state.values ?? {}) : {};
  const e = state.status === "error" ? (state.errors ?? {}) : {};
  const field = (name: string) => ({
    id: `job-${name}`,
    name,
    invalid: !!e[name],
    "aria-describedby": e[name] ? `job-${name}-error` : undefined,
  });

  return (
    <form key={formKey} action={action} className="relative grid gap-5" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="job-firstName" label={t.firstName} required error={e.firstName}>
          <TextInput {...field("firstName")} placeholder={t.firstNamePlaceholder} defaultValue={v.firstName} autoComplete="given-name" required />
        </FormField>
        <FormField id="job-lastName" label={t.lastName} required error={e.lastName}>
          <TextInput {...field("lastName")} placeholder={t.lastNamePlaceholder} defaultValue={v.lastName} autoComplete="family-name" required />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="job-email" label={t.email} required error={e.email}>
          <TextInput {...field("email")} type="email" placeholder={t.emailPlaceholder} defaultValue={v.email} autoComplete="email" required />
        </FormField>
        <FormField id="job-phone" label={t.phone} error={e.phone}>
          <TextInput {...field("phone")} type="tel" placeholder={t.phonePlaceholder} defaultValue={v.phone} autoComplete="tel" />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="job-domain" label={t.domain} required error={e.domain}>
          <NativeSelect {...field("domain")} defaultValue={v.domain ?? ""} required>
            <option value="" disabled>
              —
            </option>
            {Object.entries(t.domains).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="job-experience" label={t.experience} required error={e.experience}>
          <NativeSelect {...field("experience")} defaultValue={v.experience ?? ""} required>
            <option value="" disabled>
              —
            </option>
            {Object.entries(t.experiences).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </div>
      <FormField id="job-portfolio" label={t.portfolio} error={e.portfolio}>
        <TextInput {...field("portfolio")} type="url" inputMode="url" placeholder={t.portfolioPlaceholder} defaultValue={v.portfolio} />
      </FormField>

      <FormField id="job-cv" label={t.cv} error={localError ?? e.cv}>
        <div
          onDragOver={(ev) => {
            ev.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(ev) => {
            ev.preventDefault();
            setDragging(false);
            pick(ev.dataTransfer.files?.[0]);
          }}
          className={cn(
            "relative rounded-xl border border-dashed bg-muted/40 transition-colors",
            dragging && "border-brand bg-accent",
            (localError || e.cv) && "border-destructive",
          )}
        >
          <input
            ref={inputRef}
            id="job-cv"
            name="cv"
            type="file"
            accept="application/pdf"
            className="peer absolute inset-0 cursor-pointer opacity-0"
            onChange={(ev) => pick(ev.target.files?.[0])}
          />
          {file ? (
            <div className="relative z-10 flex items-center gap-3 p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                <FileText className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{file.name}</span>
                <span className="block text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} Mo</span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (inputRef.current) inputRef.current.value = "";
                  setFile(null);
                }}
              >
                <X /> {t.cvRemove}
              </Button>
            </div>
          ) : (
            <div className="pointer-events-none flex flex-col items-center gap-2 px-4 py-7 text-center peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50">
              <Upload className="size-5 text-brand" />
              <span className="text-sm text-muted-foreground">{t.cvDrop}</span>
            </div>
          )}
        </div>
      </FormField>

      <FormField id="job-message" label={t.message} required error={e.message}>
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
