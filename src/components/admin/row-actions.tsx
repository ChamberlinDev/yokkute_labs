"use client";

import { useTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteItem, moveItem, toggleFeatured, toggleVisibility, type Entity } from "@/lib/admin/content-actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "./confirm-dialog";

export function VisibilitySwitch({ entity, id, value, label }: { entity: Entity; id: string; value: boolean; label: string }) {
  const [pending, start] = useTransition();
  return (
    <Switch
      aria-label={label}
      checked={value}
      disabled={pending}
      onCheckedChange={(checked) =>
        start(async () => {
          await toggleVisibility(entity, id, checked);
          toast.success(checked ? "Visible sur le site." : "Masqué du site.");
        })
      }
    />
  );
}

export function FeaturedButton({ id, value }: { id: string; value: boolean }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      disabled={pending}
      aria-pressed={value}
      aria-label={value ? "Retirer de la mise en avant" : "Mettre en avant"}
      onClick={() => start(() => toggleFeatured(id, !value))}
    >
      <Star className={value ? "fill-amber-400 text-amber-500" : "text-muted-foreground"} />
    </Button>
  );
}

export function RowActions({
  entity,
  id,
  label,
  editHref,
  isFirst,
  isLast,
  extra,
}: {
  entity: Entity;
  id: string;
  label: string;
  editHref: string;
  isFirst: boolean;
  isLast: boolean;
  extra?: ReactNode;
}) {
  const [pending, start] = useTransition();
  const move = (dir: "up" | "down") => start(() => moveItem(entity, id, dir));

  return (
    <div className="flex items-center justify-end gap-0.5">
      {extra}
      <Button variant="ghost" size="icon-sm" aria-label="Monter" disabled={pending || isFirst} onClick={() => move("up")}>
        <ArrowUp />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Descendre" disabled={pending || isLast} onClick={() => move("down")}>
        <ArrowDown />
      </Button>
      <Link href={editHref} aria-label={`Modifier ${label}`} className={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
        <Pencil />
      </Link>
      <ConfirmDialog
        title={`Supprimer « ${label} » ?`}
        description="Cette action est définitive. L'élément disparaîtra immédiatement du site."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          await deleteItem(entity, id);
          toast.success("Élément supprimé.");
        }}
        trigger={
          <Button variant="ghost" size="icon-sm" aria-label={`Supprimer ${label}`} className="text-muted-foreground hover:text-destructive">
            <Trash2 />
          </Button>
        }
      />
    </div>
  );
}
