# ============================================================
# RetailIQ — Makefile
# ============================================================
# Top-level dev commands for the monorepo.
# Usage: make <target>
# ============================================================

.PHONY: help dev stop frontend backend db-migrate db-seed lint test clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ── Development ──────────────────────────────────────────────

dev: ## Start all services via Docker Compose
	docker-compose up --build

stop: ## Stop all services
	docker-compose down

frontend: ## Start frontend dev server (local, no Docker)
	cd frontend && npm run dev

backend: ## Start backend dev server (local, no Docker)
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# ── Database ─────────────────────────────────────────────────

db-migrate: ## Run Alembic migrations
	cd backend && alembic upgrade head

db-seed: ## Seed the database with sample data
	cd backend && python -m app.infrastructure.database.seed

# ── Quality ──────────────────────────────────────────────────

lint: ## Run all linters
	cd frontend && npm run lint
	cd backend && ruff check . && mypy .

test: ## Run all tests
	cd frontend && npm run test
	cd backend && pytest

# ── Cleanup ──────────────────────────────────────────────────

clean: ## Remove build artifacts and caches
	cd frontend && rm -rf node_modules dist .vite
	cd backend && find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null; true
	docker-compose down -v --remove-orphans
