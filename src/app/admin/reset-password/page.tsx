import type { Metadata } from "next";
import Link from "next/link";
import { LinkIcon } from "lucide-react";
import { findValidResetToken } from "@/lib/auth/password-reset";
import { AuthShell } from "@/components/admin/auth-shell";
import { buttonVariants } from "@/components/ui/button";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/admin/reset-password">) {
  const { token } = await searchParams;
  const value = typeof token === "string" ? token : "";
  const record = await findValidResetToken(value);

  if (!record) {
    return (
      <AuthShell title="Lien expiré ou invalide" description="Ce lien a déjà servi, a expiré (30 minutes) ou est incomplet.">
        <div className="mt-8 grid gap-4">
          <LinkIcon className="size-6 text-muted-foreground" aria-hidden />
          <Link href="/admin/forgot-password" className={buttonVariants({ size: "lg", className: "h-11 rounded-xl" })}>
            Demander un nouveau lien
          </Link>
          <Link href="/admin/login" className={buttonVariants({ variant: "ghost" })}>
            Retour à la connexion
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choisissez un nouveau mot de passe"
      description={
        <>
          Pour le compte <strong className="text-foreground">{record.user.email}</strong>. Vos sessions ouvertes seront fermées.
        </>
      }
    >
      <ResetPasswordForm token={value} email={record.user.email} />
    </AuthShell>
  );
}
