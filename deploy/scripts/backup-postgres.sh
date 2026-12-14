#!/usr/bin/env bash
# INF-501: backup diario PostgreSQL (ejecutar en el VPS con cron).
# Uso: ./deploy/scripts/backup-postgres.sh [/ruta/backups]
#
# Variables opcionales:
#   POSTGRES_CONTAINER  (default: horario-db — container_name en compose)
#   POSTGRES_USER / POSTGRES_DB  (se leen de .env del repo si existe)
#   RETENTION_DAYS      (default: 15)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
BACKUP_DIR="${1:-/var/backups/horariopro}"
CONTAINER="${POSTGRES_CONTAINER:-horario-db}"
RETENTION_DAYS="${RETENTION_DAYS:-15}"

if [[ -f "$REPO_ROOT/.env" ]]; then
  # shellcheck disable=SC1091
  set -a && . "$REPO_ROOT/.env" && set +a
fi

POSTGRES_USER="${POSTGRES_USER:-horario_app}"
POSTGRES_DB="${POSTGRES_DB:-horario_pro}"

mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"
FILE="$BACKUP_DIR/horario_pro-${STAMP}.sql.gz"

if ! docker inspect "$CONTAINER" >/dev/null 2>&1; then
  echo "ERROR: contenedor '$CONTAINER' no encontrado." >&2
  exit 1
fi

echo "Dump → $FILE (container=$CONTAINER db=$POSTGRES_DB retention=${RETENTION_DAYS}d)"
docker exec "$CONTAINER" \
  pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner --no-acl \
  | gzip -9 > "$FILE"

gunzip -t "$FILE"

find "$BACKUP_DIR" -name 'horario_pro-*.sql.gz' -mtime +"$RETENTION_DAYS" -delete
echo "OK. Retención ${RETENTION_DAYS} días. $(ls -lh "$FILE" | awk '{print $5}')"
