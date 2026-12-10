"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, KeyRound, X } from "lucide-react";
import { toast } from "sonner";
import { changePassword } from "@/lib/admin/auth-actions";
import { initialFormState, type FormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormField, TextInput } from "@/components/shared/form-controls";
import { cn } from "@/lib/utils";

export const PASSWORD_RULES = [
  { label: "12 caractères minimum", test: (v: string) => v.length >= 12 },
  { label: "Une minuscule", test: (v: string) => /[a-z]/.test(v) },
  { label: "Une majuscule", test: (v: string) => /[A-Z]/.test(v) },
  { label: "Un chiffre", test: (v: string) => /\d/.test(v) },
  { label: "Un symbole", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

export function PasswordForm({ redirectTo }: { redirectTo?: string }) {
  const [value, setValue] = useState("");
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await changePassword(prev, form);
    if (result.status === "success") setValue("");
    return result;
  }, initialFormState);
  const router = useRouter();
  const passed = useMemo(() => PASSWORD_RULES.filter((r) => r.test(value)).length, [value]);

  useEffect(() => {
    if (state.status !== "success") return;
    toast.success(state.message);
    if (redirectTo) router.replace(redirectTo);
  }, [state, redirectTo, router]);

  return (
    <form action={action} className="grid gap-5">
      <FormField id="currentPassword" label="Mot de passe actuel" error={state.errors?.currentPassword}>
        <TextInput id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
      </FormField>
      <FormField id="password" label="Nouveau mot de passe" error={state.errors?.password}>
        <TextInput
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          invalid={!!state.errors?.password}
        />
      </FormField>
      <PasswordChecklist value={value} />
      <FormField id="confirm" label="Confirmer le nouveau mot de passe" error={state.errors?.confirm}>
        <TextInput id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </FormField>
      <p className="text-xs text-muted-foreground">
        Le mot de passe est aussi vérifié, de façon anonyme, contre les bases de fuites connues (Have I Been Pwned).
      </p>
      <Button type="submit" disabled={pending || passed < PASSWORD_RULES.length} className="justify-self-start">
        {pending ? <Spinner /> : <KeyRound />}
        Mettre à jour le mot de passe
      </Button>
    </form>
  );
}

/** Jauge de robustesse et liste des règles, mises à jour pendant la saisie. */
export function PasswordChecklist({ value, id }: { value: string; id?: string }) {
  const passed = PASSWORD_RULES.filter((r) => r.test(value)).length;
  return (
    <div className="grid gap-2" id={id}>
      <div className="flex gap-1" aria-hidden>
        {PASSWORD_RULES.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full bg-muted transition-colors",
              i < passed && (passed < 3 ? "bg-red-500" : passed < 5 ? "bg-amber-500" : "bg-brand"),
            )}
          />
        ))}
      </div>
      <ul className="grid grid-cols-1 gap-1 text-xs min-[360px]:grid-cols-2">
        {PASSWORD_RULES.map((rule) => {
          const ok = rule.test(value);
          return (
            <li key={rule.label} className={cn("flex items-center gap-1.5", ok ? "text-brand" : "text-muted-foreground")}>
              {ok ? <Check className="size-3" aria-hidden /> : <X className="size-3" aria-hidden />}
              <span className="sr-only">{ok ? "Respecté :" : "Manquant :"}</span> {rule.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
