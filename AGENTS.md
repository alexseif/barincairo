# Bar in Cairo - Project Guidelines

## Architecture Overview
- **Frontend**: Vite + React 19 SPA, TanStack Router (`src/router.tsx`), TanStack Query, MapLibre GL JS, Tailwind CSS v4.
- **Backend**: Symfony 6.4 LTS (PHP 8.3), Doctrine ORM, MySQL 8, EasyAdmin 4 (`/admin`), NelmioCorsBundle.
- **Visual Design**: Khedivial palette (`#ede7d8`, `#24332d`, `#ad793b`, `#b9ae96`), 44px min touch targets.
- **Voice & Copy**: Simple, friendly, plain-English ELI5 style. No technical jargon, no pretentious wording, no em dashes.

## Project Structure
- `src/`: Client pages (`src/pages/`), global styles (`src/styles/`), routing (`src/router.tsx`).
- `components/`: Reusable UI (`components/ui/`) and map components (`components/map/`).
- `lib/`: API client, TanStack Query hooks, site config, SEO helpers.
- `backend/`: Symfony 6.4 LTS API, Doctrine entities, EasyAdmin dashboard, CLI seed/SEO commands, PHPUnit tests.
- `public/`: Static SEO/GEO files (`robots.txt`, `sitemap.xml`, `llms.txt`, `llm.txt`, `ai.txt`, `favicon.svg`).
