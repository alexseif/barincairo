---
objective: OBJECTIVE.md
spec: SPEC.md
requirements: REQUIREMENTS.md
status: complete
---

# P0 Stabilization Plan: Bar in Cairo

## Description

Stabilize, secure, and establish green automated verification gates for `barincairo.com` before resuming feature development. This sprint isolates the backend test suite from the live PostGIS database, restores local venue data, hardens public/admin API endpoints with authentication and rate limiting (`SEC-1.5`), resolves all backend (`ruff`, `mypy`) and frontend (`eslint`, TypeScript strictness, API error handling) defects, and updates CI/CD to enforce all quality gates.

## Phased Plan

### Phase 1: Test Isolation & Data Recovery
- **Task 1**: Isolate `pytest` to a dedicated `barincairo_test` PostGIS database with schema bootstrap and scoped teardown cleanup.
  - *Acceptance*: `pytest` passes 100% against `barincairo_test` without touching `barincairo_db`.
- **Task 2**: Repopulate `barincairo_db` using `backend/scripts/harvest_osm_venues.py`.
  - *Acceptance*: `GET /api/v1/venues` returns 16 active venues and running `pytest` leaves `barincairo_db` untouched at 16 venues.

### Phase 2: Security Hardening (`SEC-1.5`)
- **Task 3**: Require `current_active_superuser` on `POST /api/v1/admin/scrape`, disable public `/api/v1/auth/register`, add in-memory token-bucket rate limiting on `/api/v1/`, remove duplicate imports in `backend/app/main.py`, and add unit tests.
  - *Acceptance*: Unauthenticated scrape calls return 401, `/api/v1/auth/register` returns 404, rate limiting returns 429 when burst exceeded, all backend tests pass.

### Phase 3: Static Analysis & Frontend Bug Fixes
- **Task 4**: Fix all 52 `ruff` errors and 13 `mypy` errors in `backend/`.
  - *Acceptance*: `ruff check app scripts tests` exits 0 and `mypy app` exits 0 with all 48+ tests passing.
- **Task 5**: Install and configure ESLint for React 19 + TypeScript, remove `any` in `components/map/MapLibreMap.tsx`, and fix `subscribeWhatsApp()` silent-success fallback in `lib/api.ts`.
  - *Acceptance*: `npm run lint`, `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all pass with 0 errors.

### Phase 4: CI/CD & Container Alignment
- **Task 6**: Upgrade `.github/workflows/deploy.yml` with frontend and backend quality gates (using a PostGIS service container) and align `VITE_API_URL` build args in `Dockerfile` and `docker-compose.yml`.
  - *Acceptance*: Workflow YAML is valid, local `npm run build` and `pytest` pass, and Docker build configuration uses `VITE_API_URL`.

## Cost Estimates

| Phase | Estimated Tokens | Estimated Cost (USD) |
| :--- | :---: | :---: |
| Phase 1: Test Isolation & Data Recovery | ~15,000 | ~$0.05 |
| Phase 2: Security Hardening | ~20,000 | ~$0.07 |
| Phase 3: Static Analysis & Frontend Fixes | ~35,000 | ~$0.12 |
| Phase 4: CI/CD & Docker Alignment | ~15,000 | ~$0.05 |
| **Total** | **~85,000** | **~$0.29** |

## Precedence Graph

```mermaid
flowchart TD
    T1["Task 1: Isolate backend test DB"] --> T2["Task 2: Repopulate barincairo_db"]
    T1 --> T3["Task 3: Harden API auth & rate limits"]
    T3 --> T4["Task 4: Fix backend ruff & mypy"]
    T4 --> T6["Task 6: Upgrade CI/CD & Docker config"]
    T5["Task 5: Fix frontend lint, types & API bug"] --> T6
```
