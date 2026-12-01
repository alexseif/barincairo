# Project Completion Todo Breakdown

Plan: [project-completion-plan.md](../plan/project-completion-plan.md)

- [x] **Task 1: Remove technical jargon and update header WhatsApp link**
  - **Prerequisites**: P0 Stabilization Sprint complete.
  - **Scope**: Strip developer/infrastructure jargon from `src/pages/HomePage.tsx`, `components/map/MapLibreMap.tsx`, `src/pages/VenueDetailPage.tsx`, `src/pages/VenuesListPage.tsx`, and `index.html`. Rename header "WhatsApp Dispatch" to "WhatsApp" and open `https://wa.me/...` directly in a new tab instead of scrolling to `#subscribe`. Add unit test coverage in `__tests__/page.test.tsx`.
  - **Validation**: `npm run lint`, `npx tsc --noEmit`, `npx vitest run`, and `npm run build` all exit 0.

- [ ] **Task 2: Local/prod CORS, Dockerignore, search button & SubscriberAdmin polish**
  - **Prerequisites**: Task 1 complete.
  - **Scope**: Add `https://barincairo.local` and `https://www.barincairo.com` to `CORS_ORIGINS` in `backend/app/core/config.py`, add `backend/.dockerignore`, wire or remove inert search button in `src/pages/HomePage.tsx`, and add `name`/`email` columns to `SubscriberAdmin` in `backend/app/admin/views.py`.
  - **Validation**: `pytest`, `ruff`, `mypy`, `vitest`, and `npm run build` pass.

- [ ] **Task 3: Venue detail richness, map geolocation & SEO/GEO**
  - **Prerequisites**: Task 2 complete.
  - **Scope**: Add `safety_notes` + `venue_photos` gallery on `/venue/$slug`, implement map geolocation + recenter (`REQ-7.4`), add `LocalBusiness`/`BarOrPub` JSON-LD (`SEO-5.1`), serve dynamic `/llm.txt` and `/ai.txt` from PostGIS (`GEO-6.1`), and add Nginx security headers.
  - **Validation**: Full frontend and backend test/lint/build gates pass.

- [ ] **Task 4 (Deferred / Consider Later): Evaluate alternate bar data collection workflow**
  - **Prerequisites**: User decision on data collection strategy (curated intake/admin upload vs. Overpass + Wikimedia vs. custom method) and local WebP media pipeline.
  - **Scope**: Decide on replacement workflow for scraping and document in a dedicated spec before building.
  - **Validation**: Approved spec in `ai-work/spec/`.
