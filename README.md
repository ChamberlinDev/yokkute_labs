# Yokkute Labs — site & back-office

Site et back-office de Yokkute Labs, construits avec **Next.js 16 · React 19 · shadcn/ui · Tailwind CSS 4**,
avec **PostgreSQL** et **MinIO** auto-hébergés via Docker Compose.

- Site public bilingue **FR / EN** : accueil, à propos, services, partenaires, carrières, FAQ, contact, RGPD.
- **Back-office** `/admin` : tableau de bord, messages, candidatures, services, équipe, partenaires, FAQ, paramètres, comptes & sécurité, journal d'audit.
- **Assistant** intégré au site (moteur à règles, sans service externe) alimenté par le contenu publié.

---

## Démarrage en local

Prérequis : Node 22+, pnpm (`corepack enable`), Docker.

```bash
cp .env.example .env                               # valeurs de dev prêtes à l'emploi
docker compose -f docker-compose.dev.yml up -d     # PostgreSQL (5442) + MinIO (9200, console 9201)
pnpm install
pnpm db:migrate                                    # crée le schéma
pnpm db:seed                                       # compte admin, services, FAQ, équipe, partenaires
pnpm db:seed:demo                                  # (optionnel) messages et candidatures FICTIFS
pnpm dev                                           # http://localhost:3100
```

### Accès par défaut (développement)

| | |
|---|---|
| Back-office | <http://localhost:3100/admin> |
| E-mail | `admin@yokkutelabs.com` |
| Mot de passe | `Admin-Yokkute-2026!` |

Ce compte (rôle OWNER) est créé par `pnpm db:seed` à partir de `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` du `.env`.
Mot de passe perdu : « Mot de passe oublié ? » sur l'écran de connexion. Sans SMTP configuré, le lien s'affiche
dans le terminal de `pnpm dev`.

> ⚠️ Identifiants **de développement uniquement**. En production, définir un autre mot de passe dans `.env.production` :
> hors `localhost`, le seed impose de toute façon un changement de mot de passe à la première connexion.

| Commande | Rôle |
|---|---|
| `pnpm dev` / `build` / `start` | développement, build, production |
| `pnpm lint` · `pnpm typecheck` | qualité |
| `pnpm db:migrate` | nouvelle migration (dev) |
| `pnpm db:deploy` | applique les migrations (prod) |
| `pnpm db:seed` · `db:seed:demo` | données initiales et équipe · données fictives de démonstration |
| `pnpm db:studio` | explorateur de base Prisma |
| `pnpm import:legacy` | import des données de l'ancien site (voir plus bas) |

> L'équipe (ordre, rôles, photos, LinkedIn) reprend celle du site en ligne ; photos dans `prisma/team/`.
>
> ⚠️ `db:seed:demo` crée des messages et candidatures **fictifs**. Ne jamais l'exécuter en production.

---

## Architecture

```
src/
  app/
    [locale]/            site public (fr, en) — pages, actions serveur des formulaires
    admin/
      login/ password/   connexion, renouvellement imposé du mot de passe
      forgot-password/ reset-password/   mot de passe oublié (lien par e-mail, 30 min, usage unique)
      (panel)/           back-office protégé (sidebar, palette ⌘K)
      cv/[id]/           téléchargement sécurisé des CV (bucket privé)
      export/…           exports CSV
    api/chatbot          assistant du site
    api/health           sonde de santé (Docker)
    media/[...key]       diffusion des images publiques depuis MinIO
    sitemap.ts robots.ts
  components/
    ui/                  composants shadcn/ui (Base UI)
    site/                composants du site public
    admin/               composants du back-office
  lib/
    auth/                sessions, mots de passe
    admin/               actions serveur et requêtes du back-office
    i18n/                dictionnaires FR / EN (tous les textes du site)
    content.ts           lecture du contenu publié (mis en cache, invalidé par l'admin)
    settings.ts          paramètres modifiables depuis l'admin
    storage.ts           MinIO (S3)
    chatbot.ts           moteur de l'assistant
  proxy.ts               langue (/fr, /en), redirection des anciennes URL, garde /admin
prisma/                  schéma, migrations, seed
scripts/import-legacy.ts
```

**Contenu & cache** — les pages lisent la base via un cache taggé `content`. Chaque modification dans l'admin
invalide ce cache : le site est à jour immédiatement, sans rebuild.

**Textes** — les textes fixes du site sont dans `src/lib/i18n/dictionaries/{fr,en}.ts`. Les textes clés
(titre d'accueil, annonce, coordonnées, réseaux…) sont modifiables dans **Admin → Paramètres**.

**Anciennes URL** — `/contact`, `/a-propos`, etc. redirigent (308) vers `/fr/...` ou `/en/...` selon la langue du visiteur.

---

## Back-office

| Rôle | Accès |
|---|---|
| **Propriétaire** | tout, y compris comptes, sécurité et journal d'audit |
| **Administrateur** | contenu, messages, candidatures, paramètres |
| **Éditeur** | contenu uniquement (services, équipe, partenaires, FAQ) |

- Contenu bilingue côte à côte (FR / EN), aperçu et glisser-déposer des images, ordre par flèches, publication en un clic.
- Messages & candidatures : filtres par statut, recherche, tri, pagination, actions groupées, note interne, export CSV.
- Partenaires : type (partenaire, client, institution), logo, mise en avant ; la section du site s'active dans les paramètres.
- Palette de commandes **⌘K / Ctrl+K**, thème clair / sombre.

### Sécurité

- Sessions en base (jeton aléatoire, seul son hash SHA-256 est stocké), cookie `HttpOnly` + `Secure` + `SameSite=Lax`.
- Expiration après 30 min d'inactivité, 12 h maximum (14 jours avec « rester connecté »).
- Verrouillage 15 min après 5 échecs, limitation par adresse IP, délai constant pour les emails inconnus.
- Mots de passe : 12 caractères min. avec 4 familles de caractères, vérification anonyme contre les fuites connues
  (Have I Been Pwned, k-anonymity), renouvellement tous les 90 jours, changement imposé à la première connexion.
- Mot de passe oublié : lien unique valable 30 min (jeton haché en base), réponse identique que le compte existe ou non ; la réinitialisation ferme toutes les sessions et lève le verrouillage.
- Changement de mot de passe : fermeture des autres sessions. Désactivation d'un compte : fermeture de ses sessions.
- Il reste toujours au moins un propriétaire actif.
- Journal d'audit : connexions, échecs, comptes, contenu, paramètres, statuts, téléchargements de CV, exports.
- CV dans un bucket **privé**, servis uniquement aux administrateurs connectés ; supprimés avec la candidature (RGPD).
- Fichiers envoyés vérifiés par signature binaire (pas seulement l'extension), SVG servis avec une CSP « sandbox ».
- Formulaires publics : champ piège anti-robots, limitation de débit, validation serveur (Zod).
- En-têtes HTTP : HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `noindex` sur `/admin`.

---

## Déploiement (Docker Compose)

```bash
cp .env.example .env.production        # renseigner APP_URL, mots de passe Postgres / MinIO, SMTP, admin
docker compose --env-file .env.production up -d --build
docker compose --env-file .env.production run --rm migrate pnpm db:seed   # première installation uniquement
```

- `migrate` applique les migrations avant chaque démarrage de l'application.
- L'application écoute sur `127.0.0.1:8088` (`APP_PORT`) : placer un reverse proxy **HTTPS** devant (Nginx, Caddy),
  qui transmet `X-Forwarded-For`. Le HTTPS est requis (cookie `Secure`).
- PostgreSQL et MinIO ne sont pas exposés. Console MinIO : `127.0.0.1:9001`, à ouvrir via un tunnel SSH.
- Sauvegardes : volumes `pg_data` (ex. `pg_dump` quotidien) et `minio_data`.
- La limitation de débit est en mémoire : suffisante pour une instance. Pour plusieurs instances, passer à Redis.

---

## Migration depuis l'ancien site

Le script copie comptes admin, services, équipe, partenaires, messages, candidatures (avec CV), paramètres,
logo et journal d'audit. Il est **idempotent** : il peut être relancé sans créer de doublons.

```bash
LEGACY_DATABASE_URL=postgresql://user:pass@hote:5432/ancienne_base \
LEGACY_PUBLIC_DIR=/var/www/html/public \
LEGACY_STORAGE_DIR=/var/www/html/storage/app \
pnpm import:legacy --dry-run          # simulation, puis sans --dry-run
```

- Les mots de passe administrateurs restent valides (anciens hash bcrypt `$2y$` convertis à la première connexion).
- Le premier administrateur historique devient **propriétaire**, les autres **administrateurs**.
- Les services existants sont mis à jour avec le contenu de production (correspondance par slug).

---

## Crédits

Photos d'ambiance : [Unsplash](https://unsplash.com) (licence Unsplash, usage commercial autorisé), détail dans
`public/images/CREDITS.md`. Les photos de l'équipe proviennent de l'ancien site.
