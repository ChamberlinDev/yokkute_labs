#!/usr/bin/env bash
# =============================================================
# Déploiement de Yokkute Labs sur le serveur
#   cd /opt/yokkute_labs && bash deploy/deploy.sh
# Prérequis : Docker + Docker Compose, fichier .env.production rempli.
# =============================================================
set -Eeuo pipefail

APP_DIR="${APP_DIR:-/opt/yokkute_labs}"
BRANCH="${BRANCH:-master}"
ENV_FILE="${ENV_FILE:-.env.production}"

cd "$APP_DIR"
[ -f "$ENV_FILE" ] || { echo "Fichier $ENV_FILE introuvable (voir .env.example)."; exit 1; }

dc() { docker compose --env-file "$ENV_FILE" "$@"; }

echo "[1/4] Récupération du code ($BRANCH)…"
git fetch --prune origin
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

echo "[2/4] Construction des images…"
dc build

echo "[3/4] Migrations puis redémarrage…"
dc up -d --remove-orphans

echo "[4/4] Vérification…"
for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${APP_PORT:-8088}/api/health" >/dev/null; then
    echo "✓ Application en ligne."
    docker image prune -f >/dev/null
    exit 0
  fi
  sleep 2
done
echo "✗ L'application ne répond pas. Derniers journaux :"
dc logs --tail 80 app migrate
exit 1
