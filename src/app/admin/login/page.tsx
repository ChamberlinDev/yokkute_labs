import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { AuthShell } from "@/components/admin/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getCurrentUser()) redirect("/admin");
  const { next, reset } = await searchParams;

  return (
    <AuthShell title="Bon retour parmi nous" description="Connectez-vous pour accéder au back-office.">
      <LoginForm
        next={typeof next === "string" ? next : undefined}
        notice={reset === "1" ? "Mot de passe modifié. Connectez-vous avec le nouveau." : undefined}
      />
    </AuthShell>
  );
}
