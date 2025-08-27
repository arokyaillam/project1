#!/usr/bin/env bash
# Simple runner: creates .env, starts docker, runs migrations and starts the server
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -f .env ]; then
  echo "Creating .env from .env.example"
  cp .env.example .env
fi

# Load env vars from .env for this script
if [ -f .env ]; then
  # shellcheck disable=SC1091
  set -a
  . ./.env
  set +a
fi

echo "Starting docker compose services..."
docker compose up -d

if [ -n "${DATABASE_URL:-}" ]; then
  echo "Running prisma db push and SQL migrations..."
  npx prisma db push
  psql "$DATABASE_URL" -f docker/initdb/01_create_hypertable.sql || true
else
  echo "DATABASE_URL not set — skipping prisma db push"
fi

echo "Starting server..."
bun run src/server.ts
