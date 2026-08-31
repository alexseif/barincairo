# Bar in Cairo - Agent Guidelines

## Architecture Overview
- **Frontend**: Vite 6 + React 19 SPA, TanStack Router (file-based/declared routing in `src/router.tsx`), TanStack Query, MapLibre GL JS vector cartography, Tailwind CSS v4.
- **Backend**: FastAPI (Python 3.10+), SQLAlchemy 2.0 async + GeoAlchemy2, PostGIS (SRID 4326), SQLAdmin.
- **Visual Design**: Khedivial aesthetic matrix (`#ede7d8`, `#24332d`, `#ad793b`, `#b9ae96`), 44px min touch targets.
- **Storytelling**: English-only cultural narratives preserving authentic Cairo terminology (*Ahwa*, *Baladi Bar*, *Khedivial*).

## Project Structure
- `src/`: Client application code (`src/pages/`, `src/styles/`, `src/router.tsx`, `src/main.tsx`).
- `components/`: Reusable UI (`components/ui/`) and MapLibre cartography (`components/map/`).
- `lib/`: Utilities, API clients, TanStack Query hooks.
- `backend/`: FastAPI backend application, PostGIS models, SQLAdmin views, scrapers.
