---
objective: OBJECTIVE.md
spec: SPEC.md
requirements: REQUIREMENTS.md
status: in progress
---

# Project Completion Plan: Bar in Cairo

## Description

Complete `barincairo.com` as an authentic, jargon-free public guide to Downtown Cairo bars. This plan covers editorial copy cleanup, header WhatsApp direct action, local/prod CORS and admin polish, venue detail enhancements, map UX, SEO/GEO routes, and a deferred evaluation task for an alternate bar data collection workflow.

## Phased Plan

### Phase 1: Editorial Copy & Header UX
- **Task 1**: Remove technical jargon across all public pages (`HomePage`, `MapLibreMap`, `VenueDetailPage`, `VenuesListPage`, `index.html`) and update the header "WhatsApp Dispatch" link to "WhatsApp" opening WhatsApp directly (`https://wa.me/...`).
  - *Acceptance*: Zero technical/infrastructure wording visible on public pages; header "WhatsApp" opens `wa.me` in a new tab; `lint`, `tsc`, `vitest`, and `vite build` pass.

### Phase 2: Local/Prod Config & Admin Polish
- **Task 2**: Add `https://barincairo.local` and `https://www.barincairo.com` to `CORS_ORIGINS`, add `backend/.dockerignore`, wire or remove the inert `<Search />` button in `HomePage.tsx`, and expose `name`/`email` in `SubscriberAdmin`.
  - *Acceptance*: CORS headers work for `barincairo.local` and `www.barincairo.com`; Docker backend build context excludes `venv`; admin and frontend tests pass.

### Phase 3: Venue Richness, Map UX & SEO/GEO
- **Task 3**: Add `safety_notes` and `venue_photos` gallery on `/venue/$slug`, add map user geolocation + recenter control (`REQ-7.4`), add `LocalBusiness`/`BarOrPub` JSON-LD (`SEO-5.1`), serve dynamic `/llm.txt` and `/ai.txt` from PostGIS (`GEO-6.1`), and add Nginx security headers.
  - *Acceptance*: All new fields and routes pass backend and frontend unit/integration tests.

### Phase 4: Bar Data Collection Strategy (Deferred)
- **Task 4 (Consider Later)**: Evaluate and select an alternate bar data collection workflow and local compressed WebP media pipeline to replace brittle scraping.
  - *Acceptance*: Decision documented in a spec/ADR before implementation.

## Cost Estimates

| Phase | Estimated Tokens | Estimated Cost (USD) |
| :--- | :---: | :---: |
| Phase 1: Editorial Copy & Header UX | ~10,000 | ~$0.03 |
| Phase 2: Local/Prod Config & Admin Polish | ~15,000 | ~$0.05 |
| Phase 3: Venue Richness, Map UX & SEO/GEO | ~40,000 | ~$0.14 |
| Phase 4: Bar Data Collection (Deferred) | TBD | TBD |
| **Total (Phases 1-3)** | **~65,000** | **~$0.22** |

## Precedence Graph

```mermaid
flowchart TD
    T1["Task 1: Editorial Copy & WhatsApp Header"] --> T2["Task 2: CORS, Dockerignore & Admin Polish"]
    T2 --> T3["Task 3: Venue Details, Geolocation & SEO/GEO"]
    T3 -.-> T4["Task 4 (Deferred): Alternate Bar Data Collection"]
```
