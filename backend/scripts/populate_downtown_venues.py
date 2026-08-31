import asyncio
import logging
from geoalchemy2.elements import WKTElement
from sqlalchemy import select, delete, text
from sqlalchemy.orm import selectinload
from app.core.database import AsyncSessionLocal
from app.models.venues import Venue, Category, VibeTag, venue_vibes

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

CATEGORIES = [
    {"slug": "historic-pub", "name": "Historic Pub"},
    {"slug": "rooftop-bar", "name": "Rooftop Bar"},
    {"slug": "bistro-lounge", "name": "Bistro Lounge"},
    {"slug": "cabaret-bar", "name": "Live Cabaret & Bar"},
    {"slug": "speakeasy", "name": "Speakeasy Backroom"},
    {"slug": "pub", "name": "Pub & Tavern"},
    {"slug": "lounge", "name": "Open Air Lounge"},
    {"slug": "bars", "name": "Bars"},
]

VIBE_TAGS = [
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

VENUES = [
    {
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
        "photo_url": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=El+Horreya+Bab+El+Louk+Cairo",
    },
    {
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
        "photo_url": "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Cap+d+Or+27+Abdel+Khalek+Sarwat+Cairo",
    },
    {
        "slug": "estoril-bistro",
        "name": "Estoril Bistro & Bar",
        "category_slug": "bistro-lounge",
        "address": "12 Talaat Harb St (Passage), Downtown Cairo",
        "lng": 31.2385,
        "lat": 30.0435,
        "working_hours": "1:00 PM - 11:30 PM",
        "price_range": "$$",
        "description": "Tucked away in a quiet alley between Talaat Harb and Kasr El Nil streets, Estoril was founded in 1959 by a Greek couple. Renowned as the clandestine salon for Egypt's leading writers, poets, and filmmakers, featuring framed vintage caricatures and Mediterranean mezze.",
        "vibe_description": "Alleyway retreat favored by poets and painters",
        "vibes": ["cozy", "historic", "ambient-music", "bohemian"],
        "photo_url": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Estoril+Talaat+Harb+Cairo",
    },
    {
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
        "photo_url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=The+Greek+Club+Talaat+Harb+Cairo",
    },
    {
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
        "google_maps_url": "https://maps.google.com/?q=Windsor+Hotel+Alfy+Cairo",
    },
    {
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
        "google_maps_url": "https://maps.google.com/?q=Carlton+Hotel+26+July+Cairo",
    },
    {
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
        "google_maps_url": "https://maps.google.com/?q=Cafe+Riche+Talaat+Harb+Cairo",
    },
    {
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
        "google_maps_url": "https://maps.google.com/?q=Odeon+Palace+Hotel+Cairo",
    },
    {
        "slug": "stella-bar-hoda-shaarawi",
        "name": "Stella Bar (Hoda Shaarawi)",
        "category_slug": "pub",
        "address": "14 Hoda Shaarawi St, Downtown Cairo",
        "lng": 31.2388,
        "lat": 30.0448,
        "working_hours": "12:00 PM - 1:00 AM",
        "price_range": "$",
        "description": "A classic unpretentious downtown baladi bar, celebrated for icy Stella bottles, traditional lupin beans, and an electric mix of local working-class regulars and downtown bohemians.",
        "vibe_description": "Classic neighborhood drinking tavern",
        "vibes": ["local", "authentic", "old-times"],
        "photo_url": "https://images.unsplash.com/photo-1538488881522-4321453a99e3?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Stella+Bar+Hoda+Shaarawi+Cairo",
    },
    {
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
        "google_maps_url": "https://maps.google.com/?q=Le+Bistro+Hoda+Shaarawi+Cairo",
    },
    {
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
        "google_maps_url": "https://maps.google.com/?q=Shahrazad+Alfi+Street+Cairo",
    },
    {
        "slug": "after-eight",
        "name": "After Eight",
        "category_slug": "speakeasy",
        "address": "6 Kasr El Nil St, Downtown Cairo",
        "lng": 31.2372,
        "lat": 30.0441,
        "working_hours": "9:00 PM - 3:00 AM",
        "price_range": "$$$",
        "description": "A long-standing Downtown institution for live indie bands, funk rhythms, and late-night revelry hidden behind an unassuming doorway near Kasr El Nil.",
        "vibe_description": "Underground live music and energetic night lounge",
        "vibes": ["live-performance", "dancy", "flirty"],
        "photo_url": "https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=After+Eight+Kasr+El+Nil+Cairo",
    },
    {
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
        "photo_url": "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Carol+Bar+Kasr+El+Nil+Cairo",
    },
    {
        "slug": "townhouse-rooftop",
        "name": "Townhouse Rooftop & Raw Space",
        "category_slug": "lounge",
        "address": "10 Nabrawy St, off Champollion, Downtown Cairo",
        "lng": 31.2408,
        "lat": 30.0482,
        "working_hours": "4:00 PM - 11:00 PM",
        "price_range": "$$",
        "description": "Situated inside the historic Nabrawy arts passage, this industrial open space and rooftop terrace serves as the epicenter of Cairo's independent contemporary arts community.",
        "vibe_description": "Industrial arts passage and cultural rooftop breeze",
        "vibes": ["bohemian", "ambient-music", "authentic"],
        "photo_url": "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Townhouse+Gallery+Nabrawy+Cairo",
    },
    {
        "slug": "cairo-cellar",
        "name": "Cairo Cellar (President Hotel)",
        "category_slug": "speakeasy",
        "address": "22 Taha Hussein St, President Hotel Basement, Zamalek",
        "lng": 31.2185,
        "lat": 30.0635,
        "working_hours": "12:00 PM - 2:00 AM",
        "price_range": "$$$",
        "description": "A classic English-style pub and cellar established in the 1970s. Famous for its giant wooden wine barrels, authentic antique brass taps, and classic pub fare.",
        "vibe_description": "Subterranean English tavern with rustic oak casks",
        "vibes": ["cozy", "historic", "fancy", "old-times"],
        "photo_url": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Cairo+Cellar+President+Hotel+Zamalek",
    },
    {
        "slug": "crimson-bar-grill",
        "name": "Crimson Bar & Grill",
        "category_slug": "rooftop-bar",
        "address": "16 Montazah St, Zamalek (Overlooking Nile)",
        "lng": 31.2215,
        "lat": 30.0610,
        "working_hours": "12:00 PM - 2:00 AM",
        "price_range": "$$$",
        "description": "A premier open-air rooftop bar directly over the Nile River, providing breathtaking sunset views over the water, signature craft cocktails, and an upscale crowd.",
        "vibe_description": "Chic sunset rooftop with direct Nile views",
        "vibes": ["fancy", "flirty", "ambient-music"],
        "photo_url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Crimson+Bar+and+Grill+Zamalek",
    },
    {
        "slug": "l-aubergine",
        "name": "L'Aubergine",
        "category_slug": "bistro-lounge",
        "address": "5 Sayed El Bakry St, Zamalek",
        "lng": 31.2225,
        "lat": 30.0595,
        "working_hours": "1:00 PM - 2:00 AM",
        "price_range": "$$",
        "description": "Cairo's original vegetarian bistro turned eclectic bar and lounge. Dim, artsy lighting on the first floor and an intimate, lively cocktail bar on the upper level.",
        "vibe_description": "Intimate, dimly lit two-story bohemian cocktail bar",
        "vibes": ["bohemian", "flirty", "ambient-music"],
        "photo_url": "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=L+Aubergine+Zamalek+Cairo",
    },
    {
        "slug": "rooftop-zamalek",
        "name": "Rooftop Zamalek (Nile View)",
        "category_slug": "rooftop-bar",
        "address": "21 Mohammed Mazhar St, Zamalek",
        "lng": 31.2236,
        "lat": 30.0628,
        "working_hours": "12:00 PM - 1:00 AM",
        "price_range": "$$",
        "description": "Casual, breezy rooftop terrace perched over the Nile River on Mohammed Mazhar Street. Popular for sunset beers, evening breezes, and unobstructed river vistas.",
        "vibe_description": "Breezy riverfront terrace with open-air views",
        "vibes": ["ambient-music", "authentic", "spacious"],
        "photo_url": "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
        "google_maps_url": "https://maps.google.com/?q=Rooftop+Zamalek+Mohammed+Mazhar",
    }
]

async def populate():
    async with AsyncSessionLocal() as session:
        logger.info("Ensuring all categories exist...")
        cat_map = {}
        for cat_data in CATEGORIES:
            res = await session.execute(select(Category).where(Category.slug == cat_data["slug"]))
            cat = res.scalar_one_or_none()
            if not cat:
                cat = Category(slug=cat_data["slug"], name=cat_data["name"])
                session.add(cat)
                await session.flush()
            cat_map[cat_data["slug"]] = cat.id

        logger.info("Ensuring all vibe tags exist...")
        vibe_map = {}
        for vibe_data in VIBE_TAGS:
            res = await session.execute(select(VibeTag).where(VibeTag.slug == vibe_data["slug"]))
            vibe = res.scalar_one_or_none()
            if not vibe:
                vibe = VibeTag(slug=vibe_data["slug"], name=vibe_data["name"])
                session.add(vibe)
                await session.flush()
            vibe_map[vibe_data["slug"]] = vibe.id

        logger.info("Populating Downtown Cairo venues...")
        inserted = 0
        updated = 0

        for venue_data in VENUES:
            res = await session.execute(
                select(Venue).where(Venue.slug == venue_data["slug"])
            )
            venue = res.scalar_one_or_none()

            category_id = cat_map[venue_data["category_slug"]]
            point_geom = WKTElement(f"POINT({venue_data['lng']} {venue_data['lat']})", srid=4326)

            if not venue:
                venue = Venue(
                    slug=venue_data["slug"],
                    name=venue_data["name"],
                    category_id=category_id,
                    address=venue_data["address"],
                    location=point_geom,
                    price_range=venue_data["price_range"],
                    working_hours=venue_data["working_hours"],
                    description=venue_data["description"],
                    vibe_description=venue_data["vibe_description"],
                    photo_url=venue_data["photo_url"],
                    google_maps_url=venue_data["google_maps_url"],
                    is_active=True,
                )
                session.add(venue)
                await session.flush()
                inserted += 1
            else:
                venue.name = venue_data["name"]
                venue.category_id = category_id
                venue.address = venue_data["address"]
                venue.location = point_geom
                venue.price_range = venue_data["price_range"]
                venue.working_hours = venue_data["working_hours"]
                venue.description = venue_data["description"]
                venue.vibe_description = venue_data["vibe_description"]
                venue.photo_url = venue_data["photo_url"]
                venue.google_maps_url = venue_data["google_maps_url"]
                venue.is_active = True
                await session.flush()
                updated += 1

            # Sync vibes directly via junction table
            await session.execute(
                delete(venue_vibes).where(venue_vibes.c.venue_id == venue.id)
            )
            for v_slug in venue_data["vibes"]:
                if v_slug in vibe_map:
                    await session.execute(
                        venue_vibes.insert().values(venue_id=venue.id, vibe_id=vibe_map[v_slug])
                    )

        await session.commit()
        logger.info(f"Population complete! Inserted: {inserted}, Updated: {updated}, Total: {len(VENUES)} venues.")

if __name__ == "__main__":
    asyncio.run(populate())
