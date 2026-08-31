# Architecture Design & Implementation Plan: OSM + Wikimedia Ingestion Pipeline

**Project Name**: Bar in Cairo (`barincairo.com`)  
**Component**: Pipeline 2 (Deterministic Data Ingestion & Media Asset Engine)  
**Target Scope**: Historic Downtown Cairo (*Wust El Balad*) & Egypt Nightlife Heritage  
**Status**: Active Specification & Execution Plan  

---

## 1. System Architecture Design

The architecture transitions from ad-hoc scraping to a **deterministic, multi-stage spatial and media engine**:

```mermaid
flowchart TD
    subgraph Sources["1. Authoritative Data Sources"]
        OSM["OpenStreetMap (Overpass API)<br/>• WGS84 Node/Way Geometry<br/>• Tags: amenity=bar/pub/nightclub<br/>• Street Names, OSM IDs"]
        WD["Wikidata & Wikimedia Commons<br/>• Verified Cultural Entities<br/>• Archival & Contemporary CC Imagery<br/>• Founding Dates & Historical Notes"]
        NOM["Nominatim Reverse Geocoder<br/>• Cairo District Resolution<br/>• Standardized Arabic/English Addresses"]
    end

    subgraph CoreEngine["2. Backend Ingestion & Media Engine (Python/FastAPI)"]
        HARV["Overpass Harvester<br/>(backend/app/services/osm_harvester.py)"]
        NORM["Spatial & Metadata Normalizer<br/>• 3NF Category & Vibe Tag Mapping<br/>• Working Hours 'from - to' Format<br/>• PostGIS 15m Deduplication"]
        MED["Media Optimization Service<br/>(backend/app/services/media_service.py)<br/>• Downloads Wikimedia/Local Media<br/>• Compresses to WebP (≤ 80KB)<br/>• Stores in /public/venues/"]
    end

    subgraph Storage["3. Persistent Storage & Production Layer"]
        STG[("venue_staging Table<br/>(Pending Curation / Audit Queue)")]
        ADM["SQLAdmin Dashboard<br/>(Human Review & Bulk Promotion)"]
        PROD[("venues (PostGIS SRID 4326)<br/>Production Database")]
        SPA["Vite 6 + React 19 Frontend<br/>(MapLibre WebGL + Detail Views)"]
    end

    OSM --> HARV
    WD --> HARV
    NOM --> HARV
    HARV --> NORM
    NORM --> MED
    MED --> STG
    STG --> ADM
    ADM -->|Approve / Promote| PROD
    PROD -->|GeoJSON Feed /api/v1/venues| SPA
```

---

## 2. Component Specifications

### 2.1 Overpass Harvester (`osm_harvester.py`)
- **Query Strategy**: Queries Overpass API for nodes and ways within Cairo's bounding box (`30.03°N - 30.07°N`, `31.22°E - 31.26°E`).
- **Attributes Captured**:
  - `osm_id`, `name`, `name:en`, `name:ar`, `addr:street`, `opening_hours`.
  - Linked `wikidata` entity ID (e.g. `Q12220491` for historic cafes/bars).

### 2.2 Wikimedia Commons Media Service (`media_service.py`)
- **Entity Resolution**: Queries Wikimedia Commons API for Wikidata items or verified venue names to fetch authentic, high-resolution photographs.
- **Local Asset Storage**: Downloads full-resolution images, compresses to `.webp` format (target size $\le 80\text{KB}$ at $1200\times 800\text{px}$), and writes directly to `/public/venues/<slug>.webp`.
- **Zero Broken Links**: Eliminates external hotlinking risks by serving images directly from the local static assets volume.

### 2.3 Canonical Google Maps Place URL Generator
- Uses exact spatial coordinates (`latitude`, `longitude`) and official name to generate canonical Google Maps Place links (`https://www.google.com/maps/place/...`).

---

## 3. Phased Implementation Roadmap

### Phase 1: Core Harvester & Geocoding Engine
- Implement Overpass query client with resilient endpoints (`overpass-api.de`, `overpass.kumi.systems`).
- Add spatial bounding box validation and 15m duplicate checking against existing PostGIS records.

### Phase 2: Wikimedia Commons & Media Optimizer
- Implement media service to fetch verified images via Wikimedia Commons API.
- Download and store optimized images in `/public/venues/`.

### Phase 3: Downtown Cairo Ingestion Execution & Curation
- Execute harvesting across Downtown Cairo (`Wust El Balad`), Bab El Louk, Abdeen, Azbakeya, and Zamalek.
- Clear legacy test entries and populate verified records.

### Phase 4: End-to-End Verification
- Verify that `https://barincairo.local/` renders authentic photos, exact coordinates, and working hours with zero broken assets.
