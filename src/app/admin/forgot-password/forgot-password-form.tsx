"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, MailCheck, Send } from "lucide-react";
import { requestPasswordReset } from "@/lib/admin/password-reset-actions";
import { initialFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/shared/form-controls";
import { Spinner } from "@/components/ui/spinner";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initialFormState);

  if (state.status === "success") {
    return (
      <div className="mt-8 grid gap-6">
        <div role="status" className="rounded-2xl border border-brand/30 bg-brand/5 p-5 text-sm">
          <MailCheck className="size-6 text-brand" aria-hidden />
          <p className="mt-3 font-medium">Vérifiez votre boîte de réception</p>
          <p className="mt-1 text-muted-foreground">
            Si un compte actif correspond à <strong className="text-foreground">{state.values?.email}</strong>, un e-mail
            vient de lui être envoyé. Le lien est valable 30 minutes.
          </p>
          <p className="mt-3 text-muted-foreground">Rien reçu ? Regardez dans les indésirables, ou contactez un administrateur.</p>
        </div>
        <BackToLogin />
      </div>
    );
  }

  return (
    <form action={action} className="mt-8 grid gap-5">
      {state.status === "error" && state.message && (
        <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.message}
        </div>
      )}
      <FormField id="email" label="Adresse e-mail" error={state.errors?.email}>
        <TextInput
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          autoFocus
          defaultValue={state.values?.email}
          placeholder="vous@yokkutelabs.com"
          invalid={!!state.errors?.email}
          aria-describedby={state.errors?.email ? "email-error" : undefined}
        />
      </FormField>
      <Button type="submit" size="lg" className="h-11 rounded-xl" disabled={pending} aria-busy={pending}>
        {pending ? <Spinner /> : <Send />}
        Envoyer le lien
      </Button>
      <BackToLogin />
    </form>
  );
}

function BackToLogin() {
  return (
    <Link
      href="/admin/login"
      className="inline-flex items-center justify-center gap-1.5 rounded text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Retour à la connexion
    </Link>
  );
}
