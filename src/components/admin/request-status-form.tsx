"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { initialFormState, type FormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { NativeSelect, TextArea } from "@/components/shared/form-controls";

export function RequestStatusForm({
  action,
  status,
  note,
  statuses,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  status: string;
  note: string | null;
  statuses: Record<string, { label: string }>;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const router = useRouter();
  useEffect(() => {
    if (state.status === "success") {
      toast.success(state.message);
      router.refresh();
    } else if (state.status === "error") toast.error(state.message);
  }, [state, router]);

  return (
    <form action={formAction} className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor="status" className="text-sm font-medium">
          Statut
        </label>
        <NativeSelect id="status" name="status" defaultValue={status} className="h-10">
          {Object.entries(statuses).map(([value, s]) => (
            <option key={value} value={value}>
              {s.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="grid gap-2">
        <label htmlFor="internalNote" className="text-sm font-medium">
          Note interne
        </label>
        <TextArea
          id="internalNote"
          name="internalNote"
          rows={5}
          className="min-h-0"
          defaultValue={note ?? ""}
          placeholder="Visible uniquement par l'équipe : suivi, prochaine étape…"
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? <Spinner /> : <Save />} Enregistrer
      </Button>
    </form>
  );
}
