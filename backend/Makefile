ENV_FILE=.env

# Load env vars from .env if present
ifneq (,$(wildcard $(ENV_FILE)))
include $(ENV_FILE)
export $(shell sed 's/=.*//' $(ENV_FILE) | xargs)
endif

.PHONY: help setup-env up migrate start dev down logs restart

help:
	@echo "Makefile commands:"
	@echo "  make setup-env    - create .env from .env.example if missing"
	@echo "  make up           - start docker compose services (timescaledb, redis)"
	@echo "  make migrate      - run DB migrations (prisma db push + raw SQL)"
	@echo "  make start        - start the backend server (bun)"
	@echo "  make dev          - setup-env, up, migrate, start (full dev start)"
	@echo "  make down         - stop docker compose"

setup-env:
	@if [ ! -f $(ENV_FILE) ]; then cp .env.example $(ENV_FILE); echo "Created $(ENV_FILE) from .env.example"; else echo "$(ENV_FILE) exists"; fi

up:
	docker compose up -d

migrate:
	# Push Prisma schema and run raw SQL migration
	@if [ -n "$(DATABASE_URL)" ]; then \
		npx prisma db push; \
		psql "$(DATABASE_URL)" -f docker/initdb/01_create_hypertable.sql || true; \
	else \
		echo "DATABASE_URL not set, skipping prisma db push"; \
	fi

start:
	bun run src/server.ts

dev: setup-env up migrate
	@echo "Starting backend in background... (logs -> server.log)"
	@nohup make start > server.log 2>&1 &
	@sleep 1
	@$(MAKE) healthcheck

down:
	docker compose down

logs:
	@echo "Tailing server.log (ctrl-c to stop)"
	@tail -n +1 -f server.log

restart:
	@echo "Restarting backend..."
	@pkill -f "bun run src/server.ts" || true
	@nohup make start > server.log 2>&1 &

healthcheck:
	@echo "Waiting for backend health..."
	@retries=12; i=0; until [ $$i -ge $$retries ]; do \
		if curl -fsS http://localhost:3000/health >/dev/null 2>&1; then \
			echo "backend healthy"; exit 0; \
		fi; \
		echo "waiting for backend... ($$i)"; sleep 1; i=$$((i+1)); \
	done; \
	@echo "backend did not become healthy"; exit 1
