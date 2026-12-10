import type { Metadata } from "next";
import Image from "next/image";
import { ShieldAlert } from "lucide-react";
import { mustRotatePassword, requireUser } from "@/lib/auth/session";
import { logout } from "@/lib/admin/auth-actions";
import { PasswordForm } from "@/components/admin/password-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Renouveler le mot de passe" };

/** Page de renouvellement imposé (premier accès, réinitialisation ou mot de passe expiré). */
export default async function ForcedPasswordPage() {
  const user = await requireUser();
  const forced = mustRotatePassword(user);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 p-6">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-sm">
        <Image src="/brand/mark.png" alt="" width={36} height={36} />
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <p>
            {forced
              ? user.forcePasswordReset || !user.passwordChangedAt
                ? "Pour sécuriser votre compte, définissez un nouveau mot de passe avant de continuer."
                : "Votre mot de passe a expiré. Choisissez-en un nouveau pour continuer."
              : "Votre mot de passe est à jour. Vous pouvez tout de même le changer."}
          </p>
        </div>
        <h1 className="mt-6 text-xl font-semibold tracking-tight">Nouveau mot de passe</h1>
        <p className="mb-6 text-sm text-muted-foreground">Connecté en tant que {user.email}</p>
        <PasswordForm redirectTo="/admin" />
        <form action={logout} className="mt-6 border-t pt-4">
          <Button variant="ghost" size="sm" type="submit">
            Se déconnecter
          </Button>
        </form>
      </div>
    </div>
  );
}
