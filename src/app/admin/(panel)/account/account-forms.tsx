"use client";

import { useActionState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Save } from "lucide-react";
import { toast } from "sonner";
import { revokeOtherSessions } from "@/lib/admin/auth-actions";
import { revokeSession, updateProfile } from "@/lib/admin/security-actions";
import { initialFormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FormField, TextInput } from "@/components/shared/form-controls";

export function ProfileForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState(updateProfile, initialFormState);
  useEffect(() => {
    if (state.status === "success") toast.success(state.message);
  }, [state]);
  return (
    <form action={action} className="flex items-end gap-2">
      <FormField id="name" label="Nom affiché" error={state.errors?.name} className="flex-1">
        <TextInput id="name" name="name" defaultValue={name} required className="h-9" />
      </FormField>
      <Button type="submit" disabled={pending}>
        {pending ? <Spinner /> : <Save />} Enregistrer
      </Button>
    </form>
  );
}

export function RevokeSession({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={() => start(async () => { await revokeSession(id); toast.success("Session fermée."); })}>
      {pending ? <Spinner /> : <LogOut />} Fermer
    </Button>
  );
}

export function RevokeOtherSessions() {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await revokeOtherSessions();
          toast.success("Autres sessions fermées.");
          router.refresh();
        })
      }
    >
      {pending ? <Spinner /> : <LogOut />} Fermer les autres
    </Button>
  );
}
