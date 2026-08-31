# Requirement & Operational Axioms Specification: BARINCAIRO.COM

**Project Name**: barincairo.com (Bar in Cairo)  
**Version**: 1.5.0  
**Target Scope**: Downtown Cairo (*Wust El Balad*) & Egypt Nightlife Heritage  

---

## 0. Version & Completed Milestones Log

- **Version 1.5.0 Release Notes**:
  - ✅ **Vite + TanStack Router SPA Migration**: Standardized on high-performance Vite 6, React 19, and TanStack Router (`src/router.tsx`) with client-side WebGL vector cartography. Legacy Next.js files purged.
  - ✅ **English-Only Cultural Storytelling**: Unified English narrative focus preserving authentic Cairo terminology (*Ahwa*, *Baladi Bar*, *Khedivial*).
  - ✅ **PostGIS Spatial API**: Spatial endpoints stream GeoJSON collections from PostGIS (`/api/v1/venues`) with bounding box filtering and dynamic staging queue (`venue_staging`).
  - ✅ **WebGL Vector Map & Filtering**: Interactive MapLibre GL JS vector map with 44x44px touch targets and responsive Vibe & Price filtering.

---

## 1. Security Protocols: Secure by Design

- **SEC-1.1 (Zero-Trust Data Ingestion)**: All spatial coordinates, JSON inputs, and string data entering the Python (FastAPI) backend must be mathematically validated via Pydantic schemas. Malformed payloads must be rejected with HTTP 422 immediately.
- **SEC-1.2 (SQL Injection Immunity)**: Direct raw SQL string execution is strictly prohibited. All spatial operations must execute through GeoAlchemy2 parameterized ORM methods.
- **SEC-1.3 (Network Isolation)**: Frontend to FastAPI communication occurs via internal Docker bridge network (`barincairo_net`) or local proxy. PostGIS is bound exclusively to internal container interfaces and never exposed externally.
- **SEC-1.4 (Zero-Secrets in Code Control)**: No hardcoded database passwords, secret keys, or credentials in source code or `docker-compose.yml`. Secrets are loaded exclusively via `.env`.
- **SEC-1.5 (Token-Bucket Rate Limiting)**: Implement token-bucket rate limiting on public GeoJSON and venue endpoints to prevent scraping abuse.

---

## 2. Structural Integrity & Coding Standards

- **CODE-2.1 (Python Strictness)**: Backend Python codebase must maintain 100% PEP-8 compliance enforced via `ruff` and strict static typing via `mypy`. All functions must explicitly declare return types.
- **CODE-2.2 (TypeScript & CI Enforcement)**: Frontend TypeScript configuration must enforce `"strict": true` in `tsconfig.json`. Use of the `any` type is banned. Type checks and test verification run on CI.
- **CODE-2.3 (Decoupled Client Architecture)**: React components are decoupled from direct data transport. TanStack Query manages asynchronous server state caching, while MapLibre GL JS handles GPU-accelerated cartography rendering.

---

## 3. Geometric Rules & Mobile-First Design

- **GEO-3.1 (Mobile Axiom)**: Baseline CSS targets mobile viewports first (street-level foot navigation via smartphones in Cairo).
- **GEO-3.2 (Progressive Enhancement)**: Desktop views are applied as geometric overrides using Tailwind CSS breakpoints (e.g. `md:grid-cols-2`, `lg:grid-cols-[0.9fr_1.1fr]`).
- **GEO-3.3 (Touch Target Geometry)**: All interactive map pins, navigation buttons, category toggles, and CTAs must possess a physical touch target of at least **44x44 CSS pixels** to satisfy WCAG standards.

---

## 4. Web Vitals & Performance

- **PERF-4.1 (Performance Benchmarks)**: Target 90+ Lighthouse Mobile score with fast First Contentful Paint (FCP) and snappy client route transitions.
- **PERF-4.2 (Client Route Chunking)**: MapLibre vector map and venue detail pages are code-split using dynamic `lazy()` imports to keep the initial bundle lightweight.
- **PERF-4.3 (Asset Compression)**: Visual assets (textures, photography) are compressed in WebP/AVIF formats capped at $\le 80\text{KB}$ per asset.

---

## 5. Search Engine Optimization (SEO) & Knowledge Graph

- **SEO-5.1 (JSON-LD Structured Data)**: Index and venue views include `LocalBusiness` and `BarOrPub` JSON-LD schemas with exact `geo` coordinates, `openingHoursSpecification`, `addressLocality: Downtown / Wust El Balad`, and `priceRange`.
- **SEO-5.2 (Semantic Hierarchy)**: Use semantic HTML5 `<article>`, `<aside>`, `<nav>`, `<header>`, and `<footer>` elements with strict heading cascades.
- **SEO-5.3 (Entity Linking)**: Link historic Cairo establishments to their archival or cultural records when available.

---

## 6. Generative Engine Optimization (GEO): LLM Ingestion

- **GEO-6.1 (Dedicated Machine Routes `/llm.txt` & `/ai.txt`)**: Expose raw, compressed, markdown-formatted directory routes at `/llm.txt` and `/ai.txt` for AI crawlers without requiring JavaScript execution.
- **GEO-6.2 (High-Density Factual Structuring)**: Operational data (Vibe, Music Genre, Smoking Policy, Working Hours) is structured for optimal retrieval-augmented generation (RAG).

---

## 7. Immediate Feature Elicitation Requirements

- **REQ-7.1 (Interactive Map Selection & Custom Khedivial Tooltip Card)**:
  - **Behavior**: Clicking any venue pin on the map displays a custom-styled tooltip card with direct routing to `/venue/$slug`.
  - **Aesthetic Alignment**: Adheres to the Khedivial design matrix (`#ede7d8` limestone background, `#24332d` mahogany border, `#ad793b` gold accent linework, 44px minimum touch targets).

- **REQ-7.2 (English-Only Cultural Storytelling & Terminology)**:
  - **Axiom**: High-density English descriptions preserving authentic Egyptian terms (*Ahwa*, *Baladi Bar*, *Khedivial*, *Wust El Balad*).
  - **Working Hours**: Standardized simple text display: `'from - to'` (e.g. `12:00 PM - 2:00 AM`).

- **REQ-7.3 (Vibe & Price Filter Integration)**:
  - **UI Control**: Filter pills and mobile comboboxes for Vibe (`fancy`, `ambient-music`, `live-performance`, `oud-player`, `old-times`, `dancy`, `flirty`) and Price Range (`$`, `$$`, `$$$`).
  - **Client State**: Reactive URL search parameters (`?vibe=...&price_range=...`) synced with TanStack Router.

- **REQ-7.4 (User Geolocation & Map Recenter Control)**:
  - **GPS Indicator**: Browser Geolocation API (`navigator.geolocation`) rendering user position on the MapLibre canvas with a dedicated recenter button.

- **REQ-7.5 (Dedicated Venue Detail Pages `/venue/$slug`)**:
  - Full establishment page featuring opening hours, address, embedded mini-map, vibe badges, and directions CTA.

- **REQ-7.6 (WhatsApp Bar Hop / Bar Crawl Subscription API)**:
  - Connected subscription modal and dispatch form for curated nightlife crawls.

---

## 8. The Immutable Aesthetic Matrix

```
SYSTEM DIRECTIVE FOR UI:
Strictly adhere to the 'Bar in Cairo' Khedivial design matrix:
- Palette: Khedivial Limestone (#ede7d8), Weathered Concrete (#b9ae96), Faded Vintage Gold (#ad793b), Deep Nile Green (#24332d), Dark Mahogany (#24332d text).
- Textures: Subtle CSS noise/grain simulation evoking archival aged paper.
- Typography: Cormorant Garamond serif for expressive editorial headers, DM Mono for cartographic/metadata tags, DM Sans for body text.
- Geometry: Sharp, archival borders (0px radius). Reject modern SaaS rounded pill cards.
- Tone: Reflects the historical gravity and authenticity (الأصول) of Wust El Balad, Cairo.
```
