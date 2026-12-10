# syntax=docker/dockerfile:1.7
# Image de production Yokkute Labs (Next.js standalone).
#   docker compose build && docker compose up -d

ARG NODE_VERSION=22-alpine

# ── 1. Dépendances ───────────────────────────────────────────
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml prisma.config.ts ./
COPY prisma ./prisma
# Une URL factice suffit : le client Prisma est généré sans se connecter à la base.
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile

# ── 2. Build ─────────────────────────────────────────────────
FROM deps AS builder
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm prisma generate && pnpm build

# ── 3. Migrations (exécutées une fois avant le démarrage de l'app) ──
FROM deps AS migrator
COPY scripts ./scripts
COPY src/lib/settings-defaults.ts ./src/lib/settings-defaults.ts
COPY --from=builder /app/src/generated ./src/generated
ENV NODE_ENV=production
CMD ["pnpm", "prisma", "migrate", "deploy"]

# ── 4. Exécution ─────────────────────────────────────────────
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health >/dev/null || exit 1
CMD ["node", "server.js"]
