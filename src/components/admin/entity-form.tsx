"use client";

import { useActionState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Save } from "lucide-react";
import { toast } from "sonner";
import { initialFormState, type FormState } from "@/lib/form-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormErrorsContext } from "./fields";

/** Formulaire d'administration : action serveur, erreurs par champ, toast et redirection. */
export function EntityForm({
  action,
  children,
  cancelHref,
  submitLabel = "Enregistrer",
  aside,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  children: ReactNode;
  cancelHref?: string;
  submitLabel?: string;
  aside?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const router = useRouter();

  useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message ?? "Enregistré.");
      if (state.redirectTo) router.push(state.redirectTo);
      else router.refresh();
    } else if (state.status === "error" && state.message) {
      toast.error(state.message);
    }
  }, [state, router]);

  return (
    <FormErrorsContext value={state.errors ?? {}}>
      <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <div className="grid min-w-0 gap-6">
          {state.status === "error" && state.message && (
            <div role="alert" className="flex gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" /> {state.message}
            </div>
          )}
          {children}
        </div>
        <aside className="grid gap-4 lg:sticky lg:top-20">
          {aside}
          <div className="flex gap-2 rounded-2xl border bg-card p-4 shadow-xs">
            <Button type="submit" disabled={pending} className="flex-1">
              {pending ? <Spinner /> : <Save />} {submitLabel}
            </Button>
            {cancelHref && (
              <Link href={cancelHref} className={buttonVariants({ variant: "outline" })}>
                Annuler
              </Link>
            )}
          </div>
        </aside>
      </form>
    </FormErrorsContext>
  );
}
