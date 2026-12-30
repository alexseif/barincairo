# barincairo.com

A simple, friendly map of bars, old pubs, rooftop hangouts, and lounges across Downtown Cairo (Wust El Balad), Zamalek, and Dokki.

## Stack

- **Backend**: Symfony 6.4 LTS (PHP 8.3), Doctrine ORM, MySQL 8, EasyAdmin 4 (`/admin`), NelmioCorsBundle
- **Frontend**: Vite + React 19, TanStack Router, TanStack Query, MapLibre GL JS, Tailwind CSS v4
- **SEO & AI Search (GEO)**: Dynamic JSON-LD (`WebSite`, `FAQPage`, `ItemList`, `BarOrPub`), `robots.txt`, `sitemap.xml`, `llms.txt`

## Quick Start (Docker)

```bash
cp .env.example .env
docker compose up -d --build
```

Services:
- Frontend map app: `http://127.0.0.1:3001` (or `https://barincairo.local`)
- Symfony API: `http://127.0.0.1:8000/api/v1/venues` (or `https://api.barincairo.local`)
- EasyAdmin panel: `http://127.0.0.1:8000/admin` (or `https://api.barincairo.local/admin`)
- MySQL 8 database: `127.0.0.1:3307`

## Useful Symfony Commands

Run inside `backend/`:

```bash
# Update database tables
php bin/console doctrine:schema:update --force

# Seed or refresh all Cairo bars (Downtown, Zamalek, Dokki) + admin user
php bin/console app:seed-venues

# Regenerate public/sitemap.xml, public/llms.txt, public/llm.txt, public/ai.txt
php bin/console app:generate-seo-files

# Run Symfony backend tests
php bin/phpunit
```

## Frontend Commands

```bash
npm run dev
npm test
npm run lint
npm run build
```

## Key API Endpoints

- `GET /api/v1/health` - API health check
- `GET /api/v1/venues` - All active bars as GeoJSON (supports `?area=downtown|zamalek|dokki`, `?price_range=$|$$|$$$`, `?vibe=...`, `?category=...`, `?q=...`)
- `GET /api/v1/venues/{slug}` - Single bar details
- `GET /api/v1/categories` - Bar types
- `GET /api/v1/vibes` - Vibe tags
- `POST /api/v1/subscribers` - Save newsletter signups and bar hop requests
- `GET /sitemap.xml` and `GET /llms.txt` - Live SEO and AI crawler feeds
