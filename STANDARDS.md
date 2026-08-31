# Architectural Standards & Operational Guidelines: BARINCAIRO.COM

**Status**: Active Guidelines & Architecture Framework  
**Scope**: Standards for Human Developers & AI Agents  

---

## 1. Stack & Architecture

- **Frontend**: Vite 6 + React 19 SPA, TanStack Router (`src/router.tsx`), TanStack Query, MapLibre GL JS vector cartography, Tailwind CSS v4.
- **Backend**: FastAPI (Python 3.10+), SQLAlchemy 2.0 async + GeoAlchemy2, PostGIS (SRID 4326), SQLAdmin.
- **Data Transport**: Pure GeoJSON collections (`FeatureCollection` and `Feature` objects) from PostGIS (`GET /api/v1/venues`).
- **Dynamic Ingestion**: Staging queue (`venue_staging`) populated via scraper scripts and curated into production `venues` without hardcoded seed resets.

---

## 2. Security Patterns & Git Hygiene

### 2.1 Secrets & Credentials Management
- **Zero Credentials in Version Control**: `.env` files, API keys, database passwords, and SSH keys must NEVER be committed.
- **Environment Template**: Maintain a sanitized `.env.example` in the repository. `docker-compose.yml` reads variables exclusively from `.env`.
- **Automated Scanning**: Enforce automated secret scanning in the CI/CD pipeline.

### 2.2 API Security & Network Boundary
- **CORS Configuration**: Restrict FastAPI CORS middleware strictly to configured origins.
- **Content Security Policy (CSP)**: Send strict HTTP security headers from host Nginx.
- **Authentication**: SQLAdmin dashboard authenticated via bcrypt-hashed admin passwords using secure HTTP-only cookies.

---

## 3. Database Architecture: 3NF & PostGIS Spatial Schema

### 3.1 3rd Normal Form (3NF) Relational Schema (Transactional OLTP)

```
 ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
 │   categories    │       │     venues      │       │  venue_photos   │
 ├─────────────────┤       ├─────────────────┤       ├─────────────────┤
 │ id (PK)         │1     *│ id (PK)         │1     *│ id (PK)         │
 │ slug (UQ)       ├───────┤ category_id(FK) ├───────┤ venue_id (FK)   │
 │ name            │       │ slug (UQ)       │       │ photo_url       │
 └─────────────────┘       │ name            │       │ caption         │
                           │ location (Pt)   │       └─────────────────┘
                           │ is_active       │
                           └────────┬────────┘
                                    │1
                                    │
                                   *│ (Junction)
                           ┌────────┴────────┐
                           │   venue_vibes   │
                           ├─────────────────┤
                           │ venue_id (FK)   │
                           │ vibe_id (FK)    │
                           └─────────────────┘
```

#### Core Entities:
- **`venues`**: Primary establishment records containing PostGIS `Point` geometry (SRID 4326).
- **`categories`**: Venue taxonomies (`Historic Pub`, `Cocktail Bar`, `Rooftop`, `Cafe Bar`).
- **`vibe_tags` & `venue_vibes`**: Many-to-many relationship supporting flexible filtering tags (e.g. *old-times*, *fancy*, *ambient-music*).
- **`venue_photos`**: One-to-many photography gallery.
- **`venue_staging`**: Raw & enriched ingestion queue for newly scraped venues awaiting curation.
- **`subscribers`**: WhatsApp and email registration data.

---

## 4. Architectural Design Patterns & Separation of Concerns

### 4.1 Layered Backend Architecture (FastAPI)
```
API Routers (Pydantic Validation & HTTP Contracts)
      │
  Service Layer (Business Logic & Spatial Calculations)
      │
Repository / DAO Layer (GeoAlchemy2 & PostGIS Queries)
      │
Database (PostgreSQL + PostGIS)
```

### 4.2 Frontend Architecture (Vite + TanStack Router)
- **Declarative Client Routing**: Managed in `src/router.tsx` using TanStack Router.
- **State Management**: Server state cached and managed via TanStack Query.
- **Cartography**: MapLibre GL JS renders spatial layers directly on HTML5 Canvas.

---

## 5. Framework Directory Standards & Git Workflow

### 5.1 Backend Directory Layout Standard
```
backend/
├── app/
│   ├── core/          # Config, security, DB session setup
│   ├── models/        # GeoAlchemy2 & SQLAlchemy 3NF models
│   ├── schemas/       # Pydantic request/response schemas
│   ├── api/           # FastAPI v1 route controllers
│   └── admin/         # SQLAdmin dashboard views
├── migrations/        # Alembic database migration scripts
└── tests/             # Pytest suite
```

### 5.2 Frontend Directory Layout Standard
```
/
├── src/
│   ├── pages/         # Route page views (HomePage, VenueDetailPage)
│   ├── styles/        # Global styles (globals.css)
│   ├── router.tsx     # TanStack Router route tree
│   └── main.tsx       # Vite entrypoint
├── components/
│   ├── ui/            # Reusable UI controls (Button, Cards, Modals)
│   └── map/           # MapLibre GL JS cartography
├── lib/               # API clients, TanStack Query hooks, helpers
└── public/            # Static assets
```

### 5.3 Git Commit Standards
Conventional commits are enforced (`feat:`, `fix:`, `refactor:`, `docs:`, `perf:`, `test:`).

---

## 6. Development Do's and Don'ts Matrix

| Category | Do's ✅ | Don'ts ❌ |
| :--- | :--- | :--- |
| **Security** | Validate all API inputs via Pydantic; use parameterized GeoAlchemy2 queries; read credentials from `.env`. | Never run raw SQL strings; never commit API keys or passwords. |
| **Frontend** | Enforce 44x44px minimum touch targets; keep initial bundles lean via dynamic imports; target mobile first. | Never use TypeScript `any`; do not use SaaS rounded radii. |
| **Backend** | Annotate explicit return types; maintain 100% PEP-8 via `ruff`/`mypy`. | Never bypass Pydantic validation; never expose PostGIS port 5432 to the public internet. |
| **Verification** | Verify with unit & integration tests before committing. | Never commit broken builds or unverified migrations. |
