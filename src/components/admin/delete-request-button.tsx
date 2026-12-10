"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./confirm-dialog";

export function DeleteRequestButton({ action, label }: { action: () => Promise<void>; label: string }) {
  return (
    <ConfirmDialog
      title={`Supprimer ${label} ?`}
      description="Suppression définitive, y compris les pièces jointes. Préférez l'archivage si vous souhaitez garder une trace."
      confirmLabel="Supprimer définitivement"
      onConfirm={action}
      trigger={
        <Button variant="ghost" className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive">
          <Trash2 /> Supprimer
        </Button>
      }
    />
  );
}
