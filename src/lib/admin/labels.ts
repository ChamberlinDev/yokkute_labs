// Libellés et couleurs partagés par l'administration (utilisables côté client).
import type { CandidatureStatus, MessageStatus, PartnerKind, ServiceCategory, UserRole } from "@/generated/prisma/enums";

type Tone = "neutral" | "brand" | "info" | "warning" | "danger" | "muted";

export const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-foreground/5 text-foreground ring-foreground/10",
  brand: "bg-brand/10 text-brand ring-brand/20 dark:text-brand-glow",
  info: "bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-300",
  warning: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
  danger: "bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-300",
  muted: "bg-muted text-muted-foreground ring-foreground/5",
};

export const MESSAGE_STATUS: Record<MessageStatus, { label: string; tone: Tone }> = {
  NEW: { label: "Nouveau", tone: "brand" },
  IN_PROGRESS: { label: "En cours", tone: "info" },
  DONE: { label: "Traité", tone: "neutral" },
  ARCHIVED: { label: "Archivé", tone: "muted" },
};

export const CANDIDATURE_STATUS: Record<CandidatureStatus, { label: string; tone: Tone }> = {
  NEW: { label: "Nouvelle", tone: "brand" },
  REVIEWED: { label: "Examinée", tone: "info" },
  SHORTLISTED: { label: "Présélectionnée", tone: "warning" },
  REJECTED: { label: "Non retenue", tone: "danger" },
  ARCHIVED: { label: "Archivée", tone: "muted" },
};

export const ROLE_LABELS: Record<UserRole, { label: string; description: string }> = {
  OWNER: { label: "Propriétaire", description: "Tous les droits, y compris la gestion des comptes et de la sécurité." },
  ADMIN: { label: "Administrateur", description: "Contenu du site, messages, candidatures et paramètres." },
  EDITOR: { label: "Éditeur", description: "Contenu du site uniquement (services, équipe, partenaires, FAQ)." },
};

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
  STRATEGY: "Conseil & accompagnement",
  DIGITAL: "Digital & intégration",
  DATA_AI: "Data & IA",
};

export const PARTNER_KIND_LABELS: Record<PartnerKind, string> = {
  PARTNER: "Partenaire",
  CLIENT: "Référence client",
  INSTITUTION: "Institution / programme",
};

export const NEED_LABELS: Record<string, string> = {
  audit: "Audit numérique",
  conseil: "Conseil stratégique",
  referencement: "Référencement & présence digitale",
  integration: "Intégration numérique",
  ia: "Intégration IA",
  formation: "Formation",
  bigdata: "Big Data & BI",
  partenariat: "Partenariat",
  orientation: "Orientation",
};

export const DOMAIN_LABELS: Record<string, string> = {
  dev: "Développement",
  data: "Data / BI",
  conseil: "Conseil",
  projet: "Gestion de projet",
  formation: "Formation",
  commercial: "Commercial",
  marketing: "Marketing",
  autre: "Autre",
};

export const EXPERIENCE_LABELS: Record<string, string> = {
  junior: "< 2 ans",
  confirme: "2 à 5 ans",
  senior: "5 à 10 ans",
  expert: "> 10 ans",
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  "auth.login": "Connexion",
  "auth.login_failed": "Échec de connexion",
  "auth.locked": "Compte verrouillé",
  "auth.logout": "Déconnexion",
  "auth.password_changed": "Mot de passe modifié",
  "auth.sessions_revoked": "Sessions révoquées",
  "auth.reset_requested": "Lien de réinitialisation demandé",
  "auth.password_reset": "Mot de passe réinitialisé",
  "user.created": "Compte créé",
  "user.updated": "Compte modifié",
  "user.disabled": "Compte désactivé",
  "user.enabled": "Compte réactivé",
  "user.unlocked": "Compte déverrouillé",
  "user.password_reset": "Réinitialisation imposée",
  "content.created": "Contenu créé",
  "content.updated": "Contenu modifié",
  "content.deleted": "Contenu supprimé",
  "settings.updated": "Paramètres modifiés",
  "message.updated": "Message mis à jour",
  "message.deleted": "Message supprimé",
  "candidature.updated": "Candidature mise à jour",
  "candidature.deleted": "Candidature supprimée",
  "candidature.cv_downloaded": "CV téléchargé",
  "export.csv": "Export CSV",
};

export const SENSITIVE_ACTIONS = [
  "auth.login_failed",
  "auth.locked",
  "auth.password_reset",
  "user.created",
  "user.disabled",
  "user.updated",
  "user.password_reset",
  "auth.sessions_revoked",
];
