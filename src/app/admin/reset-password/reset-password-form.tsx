"use client";

import { useActionState, useState } from "react";
import { AlertCircle, KeyRound } from "lucide-react";
import { resetPassword } from "@/lib/admin/password-reset-actions";
import { initialFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/shared/form-controls";
import { PasswordInput } from "@/components/admin/password-input";
import { PASSWORD_RULES, PasswordChecklist } from "@/components/admin/password-form";
import { Spinner } from "@/components/ui/spinner";

export function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(resetPassword, initialFormState);
  const [value, setValue] = useState("");
  const complete = PASSWORD_RULES.every((r) => r.test(value));

  return (
    <form action={action} className="mt-8 grid gap-5">
      <input type="hidden" name="token" value={token} />
      {/* Aide les gestionnaires de mots de passe à associer le nouveau mot de passe au bon compte. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      {state.status === "error" && state.message && (
        <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {state.message}
        </div>
      )}
      <FormField id="password" label="Nouveau mot de passe" error={state.errors?.password}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          invalid={!!state.errors?.password}
          aria-describedby="password-rules"
        />
      </FormField>
      <PasswordChecklist value={value} id="password-rules" />
      <FormField id="confirm" label="Confirmer le mot de passe" error={state.errors?.confirm}>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required invalid={!!state.errors?.confirm} />
      </FormField>
      <p className="text-xs text-muted-foreground">
        Le mot de passe est aussi vérifié, de façon anonyme, contre les bases de fuites connues (Have I Been Pwned).
      </p>
      <Button type="submit" size="lg" className="h-11 rounded-xl" disabled={pending || !complete} aria-busy={pending}>
        {pending ? <Spinner /> : <KeyRound />}
        Enregistrer et se connecter
      </Button>
    </form>
  );
}
