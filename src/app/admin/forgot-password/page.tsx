import type { Metadata } from "next";
import { AuthShell } from "@/components/admin/auth-shell";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Mot de passe oublié"
      description="Indiquez l'adresse e-mail de votre compte : nous vous enverrons un lien pour en choisir un nouveau."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
