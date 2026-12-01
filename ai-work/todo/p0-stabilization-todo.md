# P0 Stabilization Todo Breakdown

Plan: [p0-stabilization-plan.md](../plan/p0-stabilization-plan.md)

- [x] **Task 1: Isolate backend test database (`barincairo_test`)**
  - **Prerequisites**: Running PostgreSQL/PostGIS instance (`barincairo_db` container).
  - **Scope**: Update `backend/tests/conftest.py` to force `DATABASE_URL` to `barincairo_test`, auto-create the database + PostGIS extension + tables + baseline test category, and scope teardown deletes in `backend/tests/test_ingestion_pipeline.py` to test records only.
  - **Validation**: `cd backend && venv/bin/pytest -q` passes and `barincairo_db` is untouched.

- [x] **Task 2: Repopulate local `barincairo_db` and verify isolation**
  - **Prerequisites**: Task 1 complete.
  - **Scope**: Run `backend/scripts/harvest_osm_venues.py` against `barincairo_db`, then re-run `pytest` to confirm live venue count remains intact.
  - **Validation**: `GET http://127.0.0.1:8000/api/v1/venues` returns 16 features before and after running `pytest`.

- [x] **Task 3: Harden backend API security and add rate limiting (`SEC-1.5`)**
  - **Prerequisites**: Task 1 complete.
  - **Scope**: Protect `POST /api/v1/admin/scrape` with `Depends(current_active_superuser)` in `backend/app/api/v1/endpoints/admin_scrape.py`, remove public `/api/v1/auth/register` and duplicate imports in `backend/app/main.py`, add lightweight in-memory token-bucket rate limiter middleware (`backend/app/core/rate_limit.py`), and add tests in `backend/tests/test_security.py`.
  - **Validation**: `pytest` passes including new 401/403/404/429 security assertions.

- [x] **Task 4: Fix backend static analysis (`ruff` and `mypy`)**
  - **Prerequisites**: Task 3 complete.
  - **Scope**: Resolve all `ruff check app scripts tests` and `mypy app` errors across backend modules and tests.
  - **Validation**: `venv/bin/ruff check app scripts tests`, `venv/bin/mypy app`, and `venv/bin/pytest -q` all exit 0.

- [x] **Task 5: Fix frontend lint, strict types, and `subscribeWhatsApp` bug**
  - **Prerequisites**: None.
  - **Scope**: Install and configure ESLint (`eslint.config.js`), replace `any` refs in `components/map/MapLibreMap.tsx` with proper `maplibre-gl` types, fix `subscribeWhatsApp()` catch block in `lib/api.ts` to return `false`, and update `__tests__/api.test.ts`.
  - **Validation**: `npm run lint`, `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all exit 0.

- [x] **Task 6: Upgrade CI/CD workflow and align Docker env config**
  - **Prerequisites**: Tasks 4 and 5 complete.
  - **Scope**: Add frontend (`tsc`, `lint`, `vitest`, `build`) and backend (`ruff`, `mypy`, `pytest` with PostGIS service) jobs to `.github/workflows/deploy.yml`, and align `VITE_API_URL` build args in `Dockerfile` and `docker-compose.yml`.
  - **Validation**: YAML syntax check passes, `npm run build` passes, and `pytest` passes.
