import {
  Briefcase,
  CircleHelp,
  FileUser,
  Handshake,
  History,
  LayoutDashboard,
  Layers,
  type LucideIcon,
  Mail,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { UserRole } from "@/generated/prisma/enums";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  min: UserRole;
  badge?: "messages" | "candidatures";
  keywords?: string;
};

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Pilotage",
    items: [{ title: "Tableau de bord", href: "/admin", icon: LayoutDashboard, min: "EDITOR", keywords: "accueil stats" }],
  },
  {
    label: "Demandes",
    items: [
      { title: "Messages", href: "/admin/messages", icon: Mail, min: "ADMIN", badge: "messages", keywords: "contact leads" },
      { title: "Candidatures", href: "/admin/candidatures", icon: FileUser, min: "ADMIN", badge: "candidatures", keywords: "cv recrutement" },
    ],
  },
  {
    label: "Contenu du site",
    items: [
      { title: "Services", href: "/admin/services", icon: Layers, min: "EDITOR", keywords: "offres expertises" },
      { title: "Équipe", href: "/admin/team", icon: Users, min: "EDITOR", keywords: "membres" },
      { title: "Partenaires", href: "/admin/partners", icon: Handshake, min: "EDITOR", keywords: "clients logos" },
      { title: "FAQ", href: "/admin/faq", icon: CircleHelp, min: "EDITOR", keywords: "questions" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { title: "Paramètres", href: "/admin/settings", icon: Settings, min: "ADMIN", keywords: "coordonnées annonce réseaux" },
      { title: "Sécurité & comptes", href: "/admin/security", icon: ShieldCheck, min: "OWNER", keywords: "utilisateurs admins" },
      { title: "Journal d'audit", href: "/admin/security/logs", icon: History, min: "OWNER", keywords: "logs historique" },
    ],
  },
];

export const ACCOUNT_ITEM: NavItem = { title: "Mon compte", href: "/admin/account", icon: Briefcase, min: "EDITOR" };

const RANK: Record<UserRole, number> = { EDITOR: 1, ADMIN: 2, OWNER: 3 };
export const canSee = (role: UserRole, item: NavItem) => RANK[role] >= RANK[item.min];
