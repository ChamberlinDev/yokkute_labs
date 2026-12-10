export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  /** Valeurs saisies, renvoyées pour ne rien perdre en cas d'erreur. */
  values?: Record<string, string>;
  /** Page vers laquelle naviguer après un succès (formulaires d'administration). */
  redirectTo?: string;
};

export const initialFormState: FormState = { status: "idle" };

/** Transforme les erreurs Zod en { champ: message }. */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "_");
    errors[key] ??= issue.message;
  }
  return errors;
}
