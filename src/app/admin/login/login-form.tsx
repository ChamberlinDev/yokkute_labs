"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, LogIn } from "lucide-react";
import { login } from "@/lib/admin/auth-actions";
import { initialFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { TextInput } from "@/components/shared/form-controls";
import { PasswordInput } from "@/components/admin/password-input";
import { Spinner } from "@/components/ui/spinner";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(login, initialFormState);
  const passwordRef = useRef<HTMLInputElement>(null);
  const error = state.status === "error" ? state.message : undefined;

  // Après un échec, on replace le curseur dans le mot de passe (l'email est conservé).
  useEffect(() => {
    if (error) passwordRef.current?.focus();
  }, [state, error]);

  return (
    <form action={action} className="mt-8 grid gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      {error ? (
        <div
          id="login-error"
          role="alert"
          className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </div>
      ) : (
        notice && (
          <div role="status" className="flex gap-2 rounded-xl border border-brand/30 bg-brand/5 p-3 text-sm text-foreground">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            {notice}
          </div>
        )
      )}

      <div className="grid gap-2">
        <Label htmlFor="email">Adresse e-mail</Label>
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
          invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
        />
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Mot de passe</Label>
          <Link
            href="/admin/forgot-password"
            className="rounded text-sm font-medium text-brand outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Mot de passe oublié ?
          </Link>
        </div>
        <PasswordInput
          ref={passwordRef}
          id="password"
          name="password"
          autoComplete="current-password"
          required
          invalid={!!error}
          aria-describedby={error ? "login-error" : undefined}
        />
      </div>

      <div className="flex items-center gap-2">
        <Checkbox id="remember" name="remember" />
        <Label htmlFor="remember" className="font-normal text-muted-foreground">
          Rester connecté 14 jours sur cet appareil
        </Label>
      </div>

      <Button type="submit" size="lg" className="h-11 rounded-xl" disabled={pending} aria-busy={pending}>
        {pending ? <Spinner /> : <LogIn />}
        {pending ? "Connexion…" : "Se connecter"}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Pas encore de compte ? Les accès sont créés par un administrateur.
      </p>
    </form>
  );
}
