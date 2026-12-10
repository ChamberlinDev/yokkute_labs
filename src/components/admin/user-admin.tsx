"use client";

import { useActionState, useState, useTransition } from "react";
import { Check, Copy, KeyRound, LockOpen, MoreHorizontal, Power, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import type { UserRole } from "@/generated/prisma/enums";
import { ROLE_LABELS } from "@/lib/admin/labels";
import { createUser, resetUserPassword, setUserDisabled, setUserRole, unlockUser } from "@/lib/admin/security-actions";
import { initialFormState, type FormState } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FormField, NativeSelect, TextInput } from "@/components/shared/form-controls";

function SecretReveal({ email, password, onClose }: { email: string; password: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mot de passe temporaire</DialogTitle>
          <DialogDescription>
            Transmettez-le à <strong>{email}</strong> par un canal sûr. Il ne sera plus affiché : l&apos;utilisateur devra le changer à sa première
            connexion.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 rounded-xl border bg-muted/50 p-3">
          <code className="flex-1 font-mono text-base tracking-wider break-all">{password}</code>
          <Button
            size="icon-sm"
            variant="outline"
            aria-label="Copier"
            onClick={async () => {
              await navigator.clipboard.writeText(password);
              setCopied(true);
            }}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </div>
        <DialogFooter>
          <Button onClick={onClose}>J&apos;ai transmis le mot de passe</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function NewUserButton() {
  const [open, setOpen] = useState(false);
  const [secret, setSecret] = useState<{ email: string; password: string } | null>(null);
  const [state, action, pending] = useActionState(async (prev: FormState, form: FormData) => {
    const result = await createUser(prev, form);
    if (result.status === "success" && result.values?.password) {
      setOpen(false);
      setSecret({ email: result.values.email, password: result.values.password });
      toast.success(result.message);
    }
    return result;
  }, initialFormState);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus /> Nouveau compte
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau compte d&apos;administration</DialogTitle>
            <DialogDescription>Un mot de passe temporaire sera généré et devra être changé à la première connexion.</DialogDescription>
          </DialogHeader>
          <form action={action} className="grid gap-4">
            <FormField id="name" label="Nom" error={state.errors?.name}>
              <TextInput id="name" name="name" required />
            </FormField>
            <FormField id="new-email" label="Email" error={state.errors?.email}>
              <TextInput id="new-email" name="email" type="email" required />
            </FormField>
            <FormField id="role" label="Rôle" hint={ROLE_LABELS.ADMIN.description}>
              <NativeSelect id="role" name="role" defaultValue="ADMIN">
                {Object.entries(ROLE_LABELS).map(([value, r]) => (
                  <option key={value} value={value}>
                    {r.label}
                  </option>
                ))}
              </NativeSelect>
            </FormField>
            <DialogFooter>
              <Button type="submit" disabled={pending}>
                {pending ? <Spinner /> : <UserPlus />} Créer le compte
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {secret && <SecretReveal {...secret} onClose={() => setSecret(null)} />}
    </>
  );
}

export function UserMenu({
  user,
}: {
  user: { id: string; email: string; role: UserRole; disabled: boolean; locked: boolean; isSelf: boolean };
}) {
  const [pending, start] = useTransition();
  const [secret, setSecret] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; message: string; password?: string }>) =>
    start(async () => {
      const res = await fn();
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
      if (res.ok && res.password) setSecret(res.password);
    });

  if (user.isSelf) return <span className="px-2 text-xs text-muted-foreground">Vous</span>;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Gérer ${user.email}`} disabled={pending} />}>
          {pending ? <Spinner /> : <MoreHorizontal />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <ShieldCheck className="mr-1 inline size-3" /> Rôle
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup value={user.role} onValueChange={(v) => run(() => setUserRole(user.id, v as UserRole))}>
              {Object.entries(ROLE_LABELS).map(([value, r]) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {r.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          {user.locked && (
            <DropdownMenuItem onClick={() => run(() => unlockUser(user.id))}>
              <LockOpen /> Déverrouiller
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => run(() => resetUserPassword(user.id))}>
            <KeyRound /> Réinitialiser le mot de passe
          </DropdownMenuItem>
          <DropdownMenuItem variant={user.disabled ? "default" : "destructive"} onClick={() => run(() => setUserDisabled(user.id, !user.disabled))}>
            <Power /> {user.disabled ? "Réactiver le compte" : "Désactiver le compte"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {secret && <SecretReveal email={user.email} password={secret} onClose={() => setSecret(null)} />}
    </>
  );
}
