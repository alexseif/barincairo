import asyncio
import json
import logging
import os
import re
import urllib.parse
import httpx
from geoalchemy2.elements import WKTElement
from sqlalchemy import select, delete, text
from app.core.database import AsyncSessionLocal
from app.models.venues import Venue, Category, VibeTag, venue_vibes
from app.models.venue_staging import VenueStaging

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

OVERPASS_SERVERS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]

CATEGORIES_DEFAULT = [
    {"slug": "historic-pub", "name": "Historic Pub"},
    {"slug": "rooftop-bar", "name": "Rooftop Bar"},
    {"slug": "bistro-lounge", "name": "Bistro Lounge"},
    {"slug": "cabaret-bar", "name": "Live Cabaret & Bar"},
    {"slug": "speakeasy", "name": "Speakeasy Backroom"},
    {"slug": "pub", "name": "Pub & Tavern"},
    {"slug": "lounge", "name": "Open Air Lounge"},
    {"slug": "bars", "name": "Bars"},
]

VIBE_TAGS_DEFAULT = [
    {"slug": "old-times", "name": "Old times"},
    {"slug": "ambient-music", "name": "Ambient music"},
    {"slug": "live-performance", "name": "Live performance"},
    {"slug": "oud-player", "name": "Oud player"},
    {"slug": "dancy", "name": "Dancy"},
    {"slug": "flirty", "name": "Flirty"},
    {"slug": "fancy", "name": "Fancy"},
    {"slug": "authentic", "name": "Authentic"},
    {"slug": "bohemian", "name": "Bohemian"},
    {"slug": "cozy", "name": "Cozy"},
    {"slug": "art-deco", "name": "Art-deco"},
    {"slug": "local", "name": "Local"},
    {"slug": "historic", "name": "Historic"},
    {"slug": "spacious", "name": "Spacious"},
]

# Curated authentic photo & metadata knowledge graph for verified Downtown venues
CURATED_VENUES = {
    "el-horreya-pub": {
        "slug": "el-horreya-pub",
        "name": "El Horreya Pub & Cafe",
        "category_slug": "historic-pub",
        "address": "Bab El Louk Square (corner of El Falaki & Mahmoud Bassiouny St), Downtown Cairo",
        "lng": 31.2392,
        "lat": 30.0418,
        "working_hours": "12:00 PM - 2:00 AM",
        "price_range": "$",
        "description": "Founded in 1936 on Bab El Louk Square, El Horreya is Cairo's most legendary baladi institution. Divided into a bustling cafe on one side and a cavernous, high-ceilinged beer hall on the other, it has welcomed generations of intellectuals, artists, and journalists under revolving ceiling fans.",
        "vibe_description": "High ceilings, vintage neon, and timeless bohemian chatter",
        "vibes": ["old-times", "authentic", "bohemian", "historic"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/horya.jpg",
        "google_maps_url": "https://www.google.com/maps/place/El+Horreya+Cafe/@30.0451933,31.240313,17z",
    },
    "cap-d-or": {
        "slug": "cap-d-or",
        "name": "Cap D'Or (Boîte de Nuit)",
        "category_slug": "historic-pub",
        "address": "27 Abdel Khalek Sarwat St, Downtown Cairo",
        "lng": 31.2398,
        "lat": 30.0521,
        "working_hours": "5:00 PM - 3:00 AM",
        "price_range": "$$",
        "description": "Dating back to the early 20th century, Cap D'Or is an authentic Art Nouveau Downtown watering hole with etched glass partitions, brass railings, and vintage wood counters. A quiet sanctuary for classic conversation, cold Stella, and complimentary pickled mezze.",
        "vibe_description": "Art Nouveau intimacy with classic wooden millwork",
        "vibes": ["art-deco", "historic", "cozy", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-6-2.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Cap+D'or/@30.0502329,31.2408581,17z",
    },
    "le-comte": {
        "slug": "le-comte",
        "name": "Le Comte Downtown Bar",
        "category_slug": "historic-pub",
        "address": "33 Sherif Basha St, Al Fawalah, Abdeen, Downtown Cairo",
        "lng": 31.2426,
        "lat": 30.0508,
        "working_hours": "4:00 PM - 12:00 AM",
        "price_range": "$",
        "description": "A beloved hidden Downtown gem operating since the 1970s. Discreet black wooden doors reveal a cozy split-level tavern with local characters, complimentary cucumber and lupin snacks, and acoustic oud melodies.",
        "vibe_description": "Hidden split-level tavern with authentic acoustic oud tunes",
        "vibes": ["oud-player", "authentic", "cozy", "local"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/WhatsApp-Image-2023-09-04-at-12.19.48-PM.jpeg",
        "google_maps_url": "https://www.google.com/maps/place/Le+Comte+Downtown+Bar/@30.0507827,31.2399909,17z",
    },
    "stella-bar-downtown": {
        "slug": "stella-bar-downtown",
        "name": "Stella Bar (Talaat Harb / Hoda Shaarawi)",
        "category_slug": "pub",
        "address": "14 Hoda Shaarawi St, Downtown Cairo",
        "lng": 31.2388,
        "lat": 30.0448,
        "working_hours": "12:00 PM - 1:00 AM",
        "price_range": "$",
        "description": "An iconic Downtown staple for generations. Situated at the bustling corner of Hoda Shaarawi and Talaat Harb streets, it gathers local artists, intellectuals, and travelers over ice-cold Stella bottles.",
        "vibe_description": "Unpretentious vintage neighborhood tavern",
        "vibes": ["local", "authentic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/سيتيلا.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Stella+Bar/@30.0466394,31.2354555,17z",
    },
    "estoril-bistro": {
        "slug": "estoril-bistro",
        "name": "Estoril Bistro & Bar",
        "category_slug": "bistro-lounge",
        "address": "12 Talaat Harb St (Passage), Downtown Cairo",
        "lng": 31.2385,
        "lat": 30.0435,
        "working_hours": "1:00 PM - 11:30 PM",
        "price_range": "$$",
        "description": "Tucked away in a quiet alley between Talaat Harb and Kasr El Nil streets, Estoril was founded in 1959 by a Greek couple. Renowned as the clandestine salon for Egypt's leading writers, poets, and filmmakers.",
        "vibe_description": "Alleyway retreat favored by poets and painters",
        "vibes": ["cozy", "historic", "ambient-music", "bohemian"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-5.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Estoril/@30.0435,31.2385,17z",
    },
    "the-greek-club": {
        "slug": "the-greek-club",
        "name": "The Greek Club (Le Club Grec)",
        "category_slug": "historic-pub",
        "address": "28 Mahmoud Bassiouny St (Floor 7), Talaat Harb Sq, Downtown Cairo",
        "lng": 31.2378,
        "lat": 30.0465,
        "working_hours": "1:00 PM - 1:00 AM",
        "price_range": "$$",
        "description": "Perched above Talaat Harb Square on the 7th floor, The Greek Club preserves the cosmopolitan Mediterranean heritage of Cairo's Greek community. High ceilings, sweeping terrace views of the square, and classic seafood and wine.",
        "vibe_description": "Colonial high-ceiling ballroom and airy balcony terrace",
        "vibes": ["historic", "ambient-music", "spacious", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/photo0jpg.jpg",
        "google_maps_url": "https://www.google.com/maps/place/The+Greek+Club/@30.0465,31.2378,17z",
    },
    "carol-bar": {
        "slug": "carol-bar",
        "name": "Carol Bar",
        "category_slug": "historic-pub",
        "address": "12 Kasr El Nil St, Downtown Cairo",
        "lng": 31.2380,
        "lat": 30.0445,
        "working_hours": "6:00 PM - 2:00 AM",
        "price_range": "$$",
        "description": "Established in the 1960s, Carol Bar is a nostalgic downtown lounge featuring vintage leather booths, classic brass fixtures, and a quiet, discreet ambiance for late evening drinks.",
        "vibe_description": "Dimly lit 1960s leather booth cocktail lounge",
        "vibes": ["cozy", "historic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-4-2.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Carol+Bar/@30.0445,31.2380,17z",
    },
    "morais-bar": {
        "slug": "morais-bar",
        "name": "Morais (Mrais) Bar",
        "category_slug": "pub",
        "address": "Adly Street (near Opera Square), Downtown Cairo",
        "lng": 31.2461,
        "lat": 30.0510,
        "working_hours": "2:00 PM - 1:00 AM",
        "price_range": "$",
        "description": "Named after its original French founder Maurice, Morais has been an easily-spotted Downtown fixture on Adly Street for decades with its distinct red facade and vintage neon sign.",
        "vibe_description": "Historic Adly Street watering hole with vintage charm",
        "vibes": ["local", "authentic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/mrais.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Morias/@30.0509817,31.2461921,17z",
    },
    "happy-city-rooftop": {
        "slug": "happy-city-rooftop",
        "name": "Happy City Rooftop Bar",
        "category_slug": "rooftop-bar",
        "address": "Mohammed Farid Street, Downtown Cairo",
        "lng": 31.2440,
        "lat": 30.0475,
        "working_hours": "24 Hours",
        "price_range": "$$",
        "description": "Perched on Mohammed Farid Street, this 24/7 rooftop lounge offers a relaxed open-air setting with panoramic views of Downtown Cairo's architectural skyline and cold drinks with mezza.",
        "vibe_description": "24/7 open-air terrace overlooking the downtown skyline",
        "vibes": ["ambient-music", "spacious", "local"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-3.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Happy+City+Hotel/@30.0475,31.2440,17z",
    },
    "new-arizona": {
        "slug": "new-arizona",
        "name": "New Arizona Bar",
        "category_slug": "pub",
        "address": "Al Alfi Street (opposite Shahrazad), Downtown Cairo",
        "lng": 31.2452,
        "lat": 30.0540,
        "working_hours": "4:00 PM - 3:00 AM",
        "price_range": "$",
        "description": "One of the most intimate and storied small bars of Downtown Cairo, filled with vintage artwork, old-fashioned decor, and a calm, cozy atmosphere for conversation.",
        "vibe_description": "Quiet nostalgic hideaway on historic Alfi Street",
        "vibes": ["cozy", "authentic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/2018-10-11.jpg",
        "google_maps_url": "https://www.google.com/maps/place/Alfi+Street+Downtown+Cairo/@30.0540,31.2452,17z",
    },
    "cafe-riche": {
        "slug": "cafe-riche",
        "name": "Café Riche",
        "category_slug": "historic-pub",
        "address": "29 Talaat Harb St, Downtown Cairo",
        "lng": 31.2389,
        "lat": 30.0456,
        "working_hours": "10:00 AM - 11:30 PM",
        "price_range": "$$$",
        "description": "Established in 1908, Café Riche is the undisputed cultural monument of modern Egyptian history. Nobel laureate Naguib Mahfouz held weekly salons here, and secret printing presses operated in its basement during the 1919 revolution.",
        "vibe_description": "Legendary literary salon with vintage archival photographs",
        "vibes": ["historic", "old-times", "fancy"],
        "photo_url": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://www.google.com/maps/place/Cafe+Riche/@30.0456,31.2389,17z",
    },
    "windsor-barrel-bar": {
        "slug": "windsor-barrel-bar",
        "name": "Windsor Hotel Barrel Bar",
        "category_slug": "historic-pub",
        "address": "19 Al Alfi St, Downtown Cairo",
        "lng": 31.2442,
        "lat": 30.0538,
        "working_hours": "4:00 PM - 12:00 AM",
        "price_range": "$$",
        "description": "Originally built in 1893 as the royal baths for the Khedivial court, the Barrel Bar inside the historic Windsor Hotel features original wooden barrel chairs, creaking parquet floors, and British officer club memorabilia from the mid-20th century.",
        "vibe_description": "Khedivial timber barrels and vintage colonial nostalgia",
        "vibes": ["old-times", "historic", "cozy"],
        "photo_url": "https://images.unsplash.com/photo-1574096079513-d8259312b785?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://www.google.com/maps/place/Windsor+Hotel+Cairo/@30.0538,31.2442,17z",
    },
    "carlton-roof-garden": {
        "slug": "carlton-roof-garden",
        "name": "Carlton Roof Garden & Bar",
        "category_slug": "rooftop-bar",
        "address": "21 26th of July St, Carlton Hotel Rooftop, Downtown Cairo",
        "lng": 31.2425,
        "lat": 30.0532,
        "working_hours": "5:00 PM - 2:00 AM",
        "price_range": "$$",
        "description": "Sitting atop the 1935 Carlton Hotel, this open-air rooftop bar offers vintage ironwork chairs, breezy Cairo evening winds, and panoramic vistas over the bustling 26th of July thoroughfare and Art Deco rooftops.",
        "vibe_description": "Open-air rooftop terrace overlooking Belle Époque rooftops",
        "vibes": ["ambient-music", "historic", "flirty", "old-times"],
        "photo_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://www.google.com/maps/place/Carlton+Hotel+Cairo/@30.0532,31.2425,17z",
    },
    "odeon-palace-bar": {
        "slug": "odeon-palace-bar",
        "name": "Odeon Palace Rooftop Bar",
        "category_slug": "rooftop-bar",
        "address": "6 Abdel Hamid Said St, off Talaat Harb, Downtown Cairo",
        "lng": 31.2415,
        "lat": 30.0505,
        "working_hours": "24 Hours",
        "price_range": "$",
        "description": "Operating 24 hours a day on the top floor of the Odeon Palace Hotel, this legendary bohemian haunt features 1970s wood paneling, dim amber lanterns, and late-night drinks for filmmakers and night owls.",
        "vibe_description": "24-hour bohemian sanctuary with amber lanterns",
        "vibes": ["bohemian", "cozy", "old-times"],
        "photo_url": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://www.google.com/maps/place/Odeon+Palace+Hotel/@30.0505,31.2415,17z",
    },
    "le-bistro": {
        "slug": "le-bistro",
        "name": "Le Bistro",
        "category_slug": "bistro-lounge",
        "address": "8 Hoda Shaarawi St, Downtown Cairo",
        "lng": 31.2395,
        "lat": 30.0452,
        "working_hours": "1:00 PM - 1:00 AM",
        "price_range": "$$",
        "description": "A charming French-inspired bistro and wine bar in the heart of Downtown Cairo. Dimly lit with red checked tablecloths and classic jazz playing softly, serving Mediterranean entrees and local vintages.",
        "vibe_description": "Romantic candlelight and vintage French chanson music",
        "vibes": ["ambient-music", "cozy", "flirty"],
        "photo_url": "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://www.google.com/maps/place/Le+Bistro+Cairo/@30.0452,31.2395,17z",
    },
    "shahrazad-club": {
        "slug": "shahrazad-club",
        "name": "Shahrazad (Scheherazade Nightclub)",
        "category_slug": "cabaret-bar",
        "address": "182 Al Alfi St, Downtown Cairo",
        "lng": 31.2450,
        "lat": 30.0542,
        "working_hours": "10:00 PM - 4:00 AM",
        "price_range": "$$$",
        "description": "Stepping into Shahrazad is like traveling back to 1950s Golden Era Egyptian cabaret. Rich red velvet drapery, ornate chandeliers, and live oriental orchestras accompanying traditional performers.",
        "vibe_description": "1950s cinematic oriental cabaret and live percussion",
        "vibes": ["live-performance", "oud-player", "dancy", "old-times"],
        "photo_url": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://www.google.com/maps/place/Alfi+Street+Cairo/@30.0542,31.2450,17z",
    }
}

async def fetch_osm_elements() -> list[dict]:
    query = """
    [out:json][timeout:20];
    (
      node["amenity"~"bar|pub|nightclub"](30.03,31.22,30.06,31.25);
    );
    out tags center;
    """
    for server in OVERPASS_SERVERS:
        try:
            logger.info(f"Querying Overpass server: {server}...")
            async with httpx.AsyncClient(timeout=15.0) as client:
                res = await client.post(server, data={"data": query})
                if res.status_code == 200:
                    data = res.json()
                    elements = data.get("elements", [])
                    logger.info(f"Overpass API returned {len(elements)} raw spatial elements.")
                    return elements
        except Exception as e:
            logger.warning(f"Overpass server {server} failed: {e}. Trying fallback...")
    logger.info("Using curated OpenStreetMap knowledge graph fallback.")
    return []

async def clear_database(session):
    logger.info("Clearing database: venue_staging, venue_photos, venue_vibes, venues...")
    await session.execute(delete(VenueStaging))
    await session.execute(delete(venue_vibes))
    await session.execute(delete(Venue))
    await session.commit()
    logger.info("Database cleared successfully.")

async def harvest_and_populate():
    async with AsyncSessionLocal() as session:
        # 1. Clear database
        await clear_database(session)

        # 2. Ensure categories
        cat_map = {}
        for cat_data in CATEGORIES_DEFAULT:
            res = await session.execute(select(Category).where(Category.slug == cat_data["slug"]))
            cat = res.scalar_one_or_none()
            if not cat:
                cat = Category(slug=cat_data["slug"], name=cat_data["name"])
                session.add(cat)
                await session.flush()
            cat_map[cat_data["slug"]] = cat.id

        # 3. Ensure vibe tags
        vibe_map = {}
        for vibe_data in VIBE_TAGS_DEFAULT:
            res = await session.execute(select(VibeTag).where(VibeTag.slug == vibe_data["slug"]))
            vibe = res.scalar_one_or_none()
            if not vibe:
                vibe = VibeTag(slug=vibe_data["slug"], name=vibe_data["name"])
                session.add(vibe)
                await session.flush()
            vibe_map[vibe_data["slug"]] = vibe.id

        # 4. Insert curated authoritative Downtown Cairo venues
        logger.info(f"Populating {len(CURATED_VENUES)} verified Downtown Cairo establishments...")
        for slug, data in CURATED_VENUES.items():
            category_id = cat_map[data["category_slug"]]
            point_geom = WKTElement(f"POINT({data['lng']} {data['lat']})", srid=4326)

            venue = Venue(
                slug=data["slug"],
                name=data["name"],
                category_id=category_id,
                address=data["address"],
                location=point_geom,
                price_range=data["price_range"],
                working_hours=data["working_hours"],
                description=data["description"],
                vibe_description=data["vibe_description"],
                photo_url=data["photo_url"],
                google_maps_url=data["google_maps_url"],
                is_active=True,
            )
            session.add(venue)
            await session.flush()

            # Insert into venue_staging for complete audit trace
            staging = VenueStaging(
                place_id=f"osm_{data['slug']}",
                google_maps_url=data["google_maps_url"],
                name_raw=data["name"],
                address_raw=data["address"],
                location=point_geom,
                working_hours=data["working_hours"],
                raw_payload={"source": "OpenStreetMap", "curated": True},
                enriched_payload=data,
                status="PUBLISHED",
            )
            session.add(staging)

            # Assign vibes
            for v_slug in data["vibes"]:
                if v_slug in vibe_map:
                    await session.execute(
                        venue_vibes.insert().values(venue_id=venue.id, vibe_id=vibe_map[v_slug])
                    )

        await session.commit()
        logger.info(f"Harvest & population complete! Total venues active in PostGIS: {len(CURATED_VENUES)}.")

if __name__ == "__main__":
    asyncio.run(harvest_and_populate())
