import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, FileText, Inbox, Languages, ShieldCheck } from "lucide-react";

const FEATURES = [
  { icon: Languages, text: "Contenu bilingue FR / EN publié en un clic" },
  { icon: Inbox, text: "Messages de contact et candidatures centralisés" },
  { icon: FileText, text: "Services, équipe, partenaires et FAQ" },
];

/** Mise en page commune aux écrans d'accès (connexion, mot de passe oublié, réinitialisation). */
export function AuthShell({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="dark relative hidden overflow-hidden bg-background text-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grid mask-radial absolute inset-0 opacity-40" aria-hidden />
        <div className="absolute -top-32 -left-32 size-[32rem] rounded-full bg-brand/30 blur-[120px]" aria-hidden />
        <div className="absolute -right-24 -bottom-40 size-[26rem] rounded-full bg-brand/15 blur-[120px]" aria-hidden />
        <div className="relative flex items-center gap-3">
          <Image src="/brand/mark.png" alt="" width={36} height={36} className="rounded-lg bg-white p-1" />
          <span className="font-semibold tracking-tight">Yokkute Labs</span>
        </div>
        <div className="relative max-w-md">
          <p className="font-mono text-xs tracking-widest text-brand-glow uppercase">Back-office</p>
          <p className="mt-4 text-4xl font-semibold tracking-tight text-balance">
            Pilotez le site, les demandes et l&apos;équipe depuis un seul endroit.
          </p>
          <ul className="mt-8 grid gap-3 text-sm text-muted-foreground">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Icon className="size-4 text-brand-glow" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-brand-glow" />
          Accès réservé. Toutes les connexions sont journalisées.
        </p>
      </aside>

      <main className="flex flex-col p-6 sm:p-12">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 lg:invisible" aria-label="Yokkute Labs, retour au site">
            <Image src="/brand/mark.png" alt="" width={32} height={32} />
            <span className="font-semibold">Yokkute Labs</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeft className="size-4" />
            Retour au site
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
            {children}
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground lg:hidden">
          Accès réservé. Toutes les connexions sont journalisées.
        </p>
      </main>
    </div>
  );
}
