import "server-only";
import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";

const COST = 12;

export function hashPassword(password: string) {
  return bcrypt.hash(password, COST);
}

/** Vérifie un mot de passe (compatible avec les anciens hash bcrypt au préfixe $2y$). */
export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash.replace(/^\$2y\$/, "$2b$"));
}

/** Règles de robustesse : 12 caractères, minuscule, majuscule, chiffre, symbole. */
export function passwordPolicyErrors(password: string) {
  const errors: string[] = [];
  if (password.length < 12) errors.push("au moins 12 caractères");
  if (!/[a-z]/.test(password)) errors.push("une minuscule");
  if (!/[A-Z]/.test(password)) errors.push("une majuscule");
  if (!/\d/.test(password)) errors.push("un chiffre");
  if (!/[^A-Za-z0-9]/.test(password)) errors.push("un symbole");
  return errors;
}

/**
 * Vérifie si le mot de passe figure dans une fuite connue (Have I Been Pwned, k-anonymity :
 * seuls les 5 premiers caractères du hash SHA-1 quittent le serveur).
 * En cas d'indisponibilité du service, on ne bloque pas.
 */
export async function isPasswordCompromised(password: string) {
  try {
    const sha1 = createHash("sha1").update(password).digest("hex").toUpperCase();
    const res = await fetch(`https://api.pwnedpasswords.com/range/${sha1.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    if (!res.ok) return false;
    const suffix = sha1.slice(5);
    return (await res.text()).split("\n").some((line) => {
      const [hash, count] = line.trim().split(":");
      return hash === suffix && Number(count) > 0;
    });
  } catch {
    return false;
  }
}
