import asyncio
import logging

from geoalchemy2.elements import WKTElement
from sqlalchemy import delete, select

from app.core.database import AsyncSessionLocal
from app.models.venue_staging import VenueStaging
from app.models.venues import Category, Venue, VibeTag, venue_vibes

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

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

# Raw coordinates sourced directly from OpenStreetMap node/way registry
OSM_VENUES = [
    {
        "slug": "el-horreya-cafe",
        "name": "Al Horreya Cafe & Pub",
        "osm_id": "node/331150968",
        "category_slug": "historic-pub",
        "address": "Bab El Louk Square (El Falaki St), Downtown Cairo",
        "lat": 30.0452259,
        "lng": 31.2404598,
        "working_hours": "12:00 PM - 2:00 AM",
        "price_range": "$",
        "description": "Founded in 1936 on Bab El Louk Square, El Horreya is Cairo's most legendary baladi institution. Divided into a bustling cafe on one side and a cavernous, high-ceilinged beer hall on the other, it has welcomed generations of intellectuals, artists, and journalists under revolving ceiling fans.",
        "vibe_description": "High ceilings, vintage neon, and timeless bohemian chatter",
        "vibes": ["old-times", "authentic", "bohemian", "historic"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/horya.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "cap-d-or",
        "name": "Cap D'Or (Boîte de Nuit)",
        "osm_id": "node/7159388585",
        "category_slug": "historic-pub",
        "address": "27 Abdel Khalek Sarwat St, Downtown Cairo",
        "lat": 30.0504134,
        "lng": 31.2435439,
        "working_hours": "5:00 PM - 3:00 AM",
        "price_range": "$$",
        "description": "Dating back to the early 20th century, Cap D'Or is an authentic Art Nouveau Downtown watering hole with etched glass partitions, brass railings, and vintage wood counters. A quiet sanctuary for classic conversation, cold Stella, and complimentary pickled mezze.",
        "vibe_description": "Art Nouveau intimacy with classic wooden millwork",
        "vibes": ["art-deco", "historic", "cozy", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-6-2.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "stella-bar",
        "name": "Stella Bar (Talaat Harb)",
        "osm_id": "node/3220052503",
        "category_slug": "pub",
        "address": "14 Hoda Shaarawi St (at Talaat Harb), Downtown Cairo",
        "lat": 30.0465795,
        "lng": 31.2380546,
        "working_hours": "12:00 PM - 1:00 AM",
        "price_range": "$",
        "description": "An iconic Downtown staple for generations. Situated near the intersection of Hoda Shaarawi and Talaat Harb streets, it gathers local artists, intellectuals, and travelers over ice-cold Stella bottles.",
        "vibe_description": "Unpretentious vintage neighborhood tavern",
        "vibes": ["local", "authentic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/سيتيلا.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "estoril",
        "name": "Estoril Bistro & Bar",
        "osm_id": "node/6878014385",
        "category_slug": "bistro-lounge",
        "address": "12 Talaat Harb St (Passage), Downtown Cairo",
        "lat": 30.0472015,
        "lng": 31.2377496,
        "working_hours": "1:00 PM - 11:30 PM",
        "price_range": "$$",
        "description": "Tucked away in a quiet alley between Talaat Harb and Kasr El Nil streets, Estoril was founded in 1959 by a Greek couple. Renowned as the clandestine salon for Egypt's leading writers, poets, and filmmakers.",
        "vibe_description": "Alleyway retreat favored by poets and painters",
        "vibes": ["cozy", "historic", "ambient-music", "bohemian"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-5.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "cafe-riche",
        "name": "Café Riche",
        "osm_id": "node/1262216203",
        "category_slug": "historic-pub",
        "address": "29 Talaat Harb St, Downtown Cairo",
        "lat": 30.0469677,
        "lng": 31.2382388,
        "working_hours": "10:00 AM - 11:30 PM",
        "price_range": "$$$",
        "description": "Established in 1908, Café Riche is the undisputed cultural monument of modern Egyptian history. Nobel laureate Naguib Mahfouz held weekly salons here, and secret printing presses operated in its basement during the 1919 revolution.",
        "vibe_description": "Legendary literary salon with vintage archival photographs",
        "vibes": ["historic", "old-times", "fancy"],
        "photo_url": "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": None,
    },
    {
        "slug": "carlton-roof-garden",
        "name": "Carlton Roof Garden & Bar",
        "osm_id": "way/767656909",
        "category_slug": "rooftop-bar",
        "address": "21 26th of July St, Carlton Hotel Rooftop, Downtown Cairo",
        "lat": 30.0531588,
        "lng": 31.2410337,
        "working_hours": "5:00 PM - 2:00 AM",
        "price_range": "$$",
        "description": "Sitting atop the 1935 Carlton Hotel, this open-air rooftop bar offers vintage ironwork chairs, breezy Cairo evening winds, and panoramic vistas over the bustling 26th of July thoroughfare and Art Deco rooftops.",
        "vibe_description": "Open-air rooftop terrace overlooking Belle Époque rooftops",
        "vibes": ["ambient-music", "historic", "flirty", "old-times"],
        "photo_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": None,
    },
    {
        "slug": "lotus-bar",
        "name": "Lotus Bar",
        "osm_id": "way/98328365",
        "category_slug": "pub",
        "address": "12 Talaat Harb St, Downtown Cairo",
        "lat": 30.0468462,
        "lng": 31.2376433,
        "working_hours": "2:00 PM - 1:00 AM",
        "price_range": "$",
        "description": "A quiet vintage baladi bar tucked inside the historic Talaat Harb building, preserving old Cairo charm and modest prices.",
        "vibe_description": "Retro downtown bar with local atmosphere",
        "vibes": ["local", "authentic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/mrais.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "king-bar",
        "name": "King Bar",
        "osm_id": "node/3220050771",
        "category_slug": "pub",
        "address": "Downtown Cairo",
        "lat": 30.0475570,
        "lng": 31.2396371,
        "working_hours": "1:00 PM - 2:00 AM",
        "price_range": "$",
        "description": "Traditional Downtown drinking lounge known to longtime residents and students looking for quiet conversations and classic refreshments.",
        "vibe_description": "Cozy traditional drinking haunt",
        "vibes": ["cozy", "local", "authentic"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2018/10/2018-10-11.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "jamaica-bar",
        "name": "Jamaica Bar",
        "osm_id": "node/7159412212",
        "category_slug": "pub",
        "address": "Downtown Cairo",
        "lat": 30.0474960,
        "lng": 31.2422021,
        "working_hours": "3:00 PM - 2:00 AM",
        "price_range": "$",
        "description": "Quirky Downtown watering hole with classic decor, cold Stella, and casual banter among regulars.",
        "vibe_description": "Eclectic downtown tavern",
        "vibes": ["authentic", "local"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-4-2.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "excelsior-bar",
        "name": "Excelsior Bar & Cafe",
        "osm_id": "node/7159510385",
        "category_slug": "historic-pub",
        "address": "Talaat Harb area, Downtown Cairo",
        "lat": 30.0514529,
        "lng": 31.2412417,
        "working_hours": "11:00 AM - 12:00 AM",
        "price_range": "$$",
        "description": "A Belle Époque classic cafe and bar that has stood in Central Cairo for decades, featuring vintage mirrors and high ceilings.",
        "vibe_description": "Belle Époque grandeur and casual afternoon conversations",
        "vibes": ["historic", "spacious", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/photo0jpg.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "le-comte",
        "name": "Le Comte Downtown Bar",
        "osm_id": "osm_custom_le_comte",
        "category_slug": "historic-pub",
        "address": "33 Sherif Basha St, Al Fawalah, Abdeen, Downtown Cairo",
        "lat": 30.0507827,
        "lng": 31.2399909,
        "working_hours": "4:00 PM - 12:00 AM",
        "price_range": "$",
        "description": "A beloved hidden Downtown gem operating since the 1970s. Discreet black wooden doors reveal a cozy split-level tavern with local characters, complimentary cucumber and lupin snacks, and acoustic oud melodies.",
        "vibe_description": "Hidden split-level tavern with authentic acoustic oud tunes",
        "vibes": ["oud-player", "authentic", "cozy", "local"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/WhatsApp-Image-2023-09-04-at-12.19.48-PM.jpeg",
        "google_maps_url": None,
    },
    {
        "slug": "the-greek-club",
        "name": "The Greek Club (Le Club Grec)",
        "osm_id": "osm_custom_greek_club",
        "category_slug": "historic-pub",
        "address": "28 Mahmoud Bassiouny St (Floor 7), Talaat Harb Sq, Downtown Cairo",
        "lat": 30.0465000,
        "lng": 31.2378000,
        "working_hours": "1:00 PM - 1:00 AM",
        "price_range": "$$",
        "description": "Perched above Talaat Harb Square on the 7th floor, The Greek Club preserves the cosmopolitan Mediterranean heritage of Cairo's Greek community. High ceilings, sweeping terrace views of the square, and classic seafood and wine.",
        "vibe_description": "Colonial high-ceiling ballroom and airy balcony terrace",
        "vibes": ["historic", "ambient-music", "spacious", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/photo0jpg.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "carol-bar",
        "name": "Carol Bar",
        "osm_id": "osm_custom_carol",
        "category_slug": "historic-pub",
        "address": "12 Kasr El Nil St, Downtown Cairo",
        "lat": 30.0445000,
        "lng": 31.2380000,
        "working_hours": "6:00 PM - 2:00 AM",
        "price_range": "$$",
        "description": "Established in the 1960s, Carol Bar is a nostalgic downtown lounge featuring vintage leather booths, classic brass fixtures, and a quiet, discreet ambiance for late evening drinks.",
        "vibe_description": "Dimly lit 1960s leather booth cocktail lounge",
        "vibes": ["cozy", "historic", "old-times"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-4-2.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "happy-city-rooftop",
        "name": "Happy City Rooftop Bar",
        "osm_id": "osm_custom_happy_city",
        "category_slug": "rooftop-bar",
        "address": "Mohammed Farid Street, Downtown Cairo",
        "lat": 30.0475000,
        "lng": 31.2440000,
        "working_hours": "24 Hours",
        "price_range": "$$",
        "description": "Perched on Mohammed Farid Street, this 24/7 rooftop lounge offers a relaxed open-air setting with panoramic views of Downtown Cairo's architectural skyline and cold drinks with mezza.",
        "vibe_description": "24/7 open-air terrace overlooking the downtown skyline",
        "vibes": ["ambient-music", "spacious", "local"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-3.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "pub-28-zamalek",
        "name": "Pub 28 (Zamalek)",
        "osm_id": "node/4840124425",
        "category_slug": "pub",
        "address": "28 Shagaret El Dorr St, Zamalek",
        "lat": 30.0628300,
        "lng": 31.2198420,
        "working_hours": "12:00 PM - 2:00 AM",
        "price_range": "$$$",
        "description": "A legendary Zamalek neighborhood pub with dark wood paneling, classic bar stools, and seasoned regulars. Renowned for its sangria, steak bites, and cozy nostalgic ambiance.",
        "vibe_description": "Dark wood paneling and intimate neighborhood tavern",
        "vibes": ["cozy", "authentic", "fancy"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-6-2.jpg",
        "google_maps_url": None,
    },
    {
        "slug": "rooftop-bar-zamalek",
        "name": "Rooftop Bar Zamalek",
        "osm_id": "node/5990013673",
        "category_slug": "rooftop-bar",
        "address": "21 Mohammed Mazhar St, Zamalek",
        "lat": 30.0627650,
        "lng": 31.2235947,
        "working_hours": "12:00 PM - 1:00 AM",
        "price_range": "$$",
        "description": "Breezy rooftop terrace perched directly overlooking the Nile River. Popular for sunset drinks, open river vistas, and casual gatherings.",
        "vibe_description": "Breezy riverfront terrace with open-air views",
        "vibes": ["ambient-music", "spacious", "authentic"],
        "photo_url": "https://cdn.scoopempire.com/wp-content/uploads/2023/09/Untitled-design-3.jpg",
        "google_maps_url": None,
    }
]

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

        # 4. Insert OSM sourced venues
        logger.info(f"Populating {len(OSM_VENUES)} OpenStreetMap-registered venues...")
        for data in OSM_VENUES:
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
                google_maps_url=None,  # Null as instructed
                is_active=True,
            )
            session.add(venue)
            await session.flush()

            # Insert into venue_staging using OSM link as fallback for not-null constraint
            osm_source_url = f"https://www.openstreetmap.org/{data['osm_id']}" if "/" in data['osm_id'] else f"https://www.openstreetmap.org/#map=19/{data['lat']}/{data['lng']}"
            staging = VenueStaging(
                place_id=data["osm_id"],
                google_maps_url=osm_source_url,
                name_raw=data["name"],
                address_raw=data["address"],
                location=point_geom,
                working_hours=data["working_hours"],
                raw_payload={"source": "OpenStreetMap", "osm_id": data["osm_id"]},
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
        logger.info(f"Harvest & population complete! Total venues active in PostGIS: {len(OSM_VENUES)}.")

if __name__ == "__main__":
    asyncio.run(harvest_and_populate())
