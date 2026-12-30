"use client";

import { lazy, Suspense, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Compass,
  MapPin,
  Menu,
  Sparkles,
  X,
  Tag,
  DollarSign,
  List,
} from "lucide-react";
const MapLibreMap = lazy(() => import("@/components/map/MapLibreMap"));
import {
  getVenueName,
  getVenueDescription,
  getVenueAddress,
  getVenueAreaLabel,
  type GeoJSONFeature,
} from "@/lib/api";
import PersonalCrawlCard from "@/components/ui/PersonalCrawlCard";
import { CONTACT_CONFIG } from "@/lib/config";
import { useVenuesQuery } from "@/lib/hooks";
import { usePageSeo } from "@/lib/seo";
import { useSearch, useNavigate, Link } from "@tanstack/react-router";

const AREA_FILTERS = [
  { slug: "all", name: "All Areas" },
  { slug: "downtown", name: "Downtown" },
  { slug: "zamalek", name: "Zamalek" },
  { slug: "dokki", name: "Dokki" },
];

const VIBE_FILTERS = [
  { slug: "all", name: "All Vibes" },
  { slug: "old-times", name: "Old times" },
  { slug: "ambient-music", name: "Chill music" },
  { slug: "live-performance", name: "Live music" },
  { slug: "rooftop-views", name: "Great view" },
  { slug: "dancy", name: "Dancy" },
  { slug: "flirty", name: "Date night" },
  { slug: "fancy", name: "Dress up" },
  { slug: "cozy", name: "Cozy" },
];

const PRICE_FILTERS = [
  { slug: "all", name: "All Prices" },
  { slug: "$", name: "$ Budget" },
  { slug: "$$", name: "$$ Mid-range" },
  { slug: "$$$", name: "$$$ Upscale" },
];

const FAQ_ITEMS = [
  {
    question: "Which neighborhoods are on this Cairo bar map?",
    answer:
      "We cover three central Cairo areas: Downtown Cairo (Wust El Balad) for classic old pubs and hidden rooftops, Zamalek for leafy island bars and Nile views, and Dokki for live music clubs and hotel lounges.",
  },
  {
    question: "What is a baladi bar?",
    answer:
      "A baladi bar is a simple, old-school local Egyptian pub. Expect wooden tables, cold Stella or Sakara beer, salty snacks like lupin beans, friendly regulars, and budget prices ($).",
  },
  {
    question: "How do the Cairo bar hops work?",
    answer:
      "We walk to about 4 different bars in one evening in a small group of up to 6 to 8 people. Fill out the short form above or message me on WhatsApp and we will set up a route that matches your vibe.",
  },
  {
    question: "Do I need a reservation or dress code?",
    answer:
      "Budget local pubs ($) are walk-in and super casual. Upscale rooftops and hotel lounges ($$$) sometimes ask for a reservation on Thursday or Friday nights and smart-casual clothes.",
  },
];

export default function HomePage() {
  const [selectedFeature, setSelectedFeature] = useState<GeoJSONFeature | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [mobileNav, setMobileNav] = useState(false);

  const search = useSearch({ strict: false }) as {
    area?: string;
    vibe?: string;
    price_range?: string;
  };
  const navigate = useNavigate({ from: "/" });

  const activeAreaFilter = search.area || "all";
  const activeVibeFilter = search.vibe || "all";
  const activePriceFilter = search.price_range || "all";

  usePageSeo({
    title: "barincairo.com - Simple Map of Bars in Cairo (Downtown, Zamalek & Dokki)",
    description:
      "A simple, friendly map of bars, old pubs, rooftops, and late-night hangouts across Downtown Cairo, Zamalek, and Dokki. Filter by mood or price, or join a bar hop.",
    canonicalPath: "/",
  });

  const setActiveAreaFilter = (area: string) => {
    setSelectedFeature(null);
    setCarouselIndex(0);
    navigate({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        area: area !== "all" ? area : undefined,
      }),
      replace: true,
    });
  };

  const setActiveVibeFilter = (vibe: string) => {
    setSelectedFeature(null);
    setCarouselIndex(0);
    navigate({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        vibe: vibe !== "all" ? vibe : undefined,
      }),
      replace: true,
    });
  };

  const setActivePriceFilter = (price: string) => {
    setSelectedFeature(null);
    setCarouselIndex(0);
    navigate({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        price_range: price !== "all" ? price : undefined,
      }),
      replace: true,
    });
  };

  const filters = {
    area: activeAreaFilter !== "all" ? activeAreaFilter : undefined,
    vibe: activeVibeFilter !== "all" ? activeVibeFilter : undefined,
    price_range: activePriceFilter !== "all" ? activePriceFilter : undefined,
  };

  const { data: venuesData = { type: "FeatureCollection", features: [] } } = useVenuesQuery(filters);

  // Featured picks carousel (up to 5 bars from current filter)
  const carouselVenues = venuesData.features.slice(0, 5);
  const safeCarouselIndex = carouselVenues.length > 0 ? carouselIndex % carouselVenues.length : 0;
  const effectiveSelectedFeature =
    selectedFeature && venuesData.features.some((f) => f.properties.id === selectedFeature.properties.id)
      ? selectedFeature
      : null;
  const activeCardFeature =
    effectiveSelectedFeature || carouselVenues[safeCarouselIndex] || venuesData.features[0] || null;
  const selectedProps = activeCardFeature?.properties;

  const handlePrevCarousel = () => {
    if (carouselVenues.length === 0) return;
    const nextIdx = (safeCarouselIndex - 1 + carouselVenues.length) % carouselVenues.length;
    setCarouselIndex(nextIdx);
    setSelectedFeature(carouselVenues[nextIdx]);
  };

  const handleNextCarousel = () => {
    if (carouselVenues.length === 0) return;
    const nextIdx = (safeCarouselIndex + 1) % carouselVenues.length;
    setCarouselIndex(nextIdx);
    setSelectedFeature(carouselVenues[nextIdx]);
  };

  const cleanPhone = CONTACT_CONFIG.WHATSAPP_NUMBER.replace(/[^0-9]/g, "");
  const headerWaUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(CONTACT_CONFIG.DEFAULT_WA_MESSAGE)}`
    : `https://wa.me/?text=${encodeURIComponent(CONTACT_CONFIG.DEFAULT_WA_MESSAGE)}`;

  const activeAreaName =
    AREA_FILTERS.find((a) => a.slug === activeAreaFilter)?.name || "All Areas";

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <a
        href="#map"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:text-primary-foreground"
      >
        Skip to Cairo bar map
      </a>

      {/* Header Navigation */}
      <header className="relative z-20 border-b border-border/70 bg-background/95">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <a
            href="#top"
            className="group flex items-center gap-3"
            aria-label="Bar in Cairo home"
          >
            <span className="font-serif text-[2rem] font-semibold tracking-[-0.05em] text-primary">
              bar<span className="text-accent">in</span>cairo
            </span>
            <span className="hidden border-l border-border pl-3 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-muted-foreground sm:block">
              Cairo Bar Map
            </span>
          </a>

          <nav
            aria-label="Main navigation"
            className={`${
              mobileNav ? "flex" : "hidden"
            } absolute left-0 right-0 top-full z-40 flex-col gap-3 border-b border-border bg-background px-5 py-5 font-mono text-[0.75rem] uppercase tracking-[0.16em] shadow-md md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            <a
              href="#map"
              onClick={() => setMobileNav(false)}
              className="flex min-h-[44px] items-center text-muted-foreground transition-colors hover:text-primary"
            >
              The Map
            </a>
            <Link
              to="/venues"
              onClick={() => setMobileNav(false)}
              className="flex min-h-[44px] items-center text-muted-foreground transition-colors hover:text-primary"
            >
              All Bars
            </Link>
            <a
              href="#bar-hops"
              onClick={() => setMobileNav(false)}
              className="flex min-h-[44px] items-center text-muted-foreground transition-colors hover:text-primary"
            >
              Bar Hops
            </a>
            <a
              href="#faq"
              onClick={() => setMobileNav(false)}
              className="flex min-h-[44px] items-center text-muted-foreground transition-colors hover:text-primary"
            >
              FAQ
            </a>
            <a
              href={headerWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileNav(false)}
              className="inline-flex min-h-[44px] items-center justify-center border border-primary px-4 py-2 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              WhatsApp <ArrowUpRight className="ml-1 inline size-3.5" />
            </a>
          </nav>

          <button
            type="button"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center p-2 md:hidden"
            onClick={() => setMobileNav(!mobileNav)}
            aria-label={mobileNav ? "Close menu" : "Open menu"}
            aria-expanded={mobileNav}
          >
            {mobileNav ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section
          id="top"
          className="mx-auto grid max-w-[1440px] gap-8 px-5 pb-12 pt-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:px-10 lg:pb-16 lg:pt-20"
        >
          <div>
            <p className="mb-4 flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-accent">
              <Compass className="size-3.5" /> Downtown · Zamalek · Dokki
            </p>
            <h1 className="max-w-3xl font-serif text-[clamp(3.3rem,8vw,8.2rem)] font-semibold leading-[0.84] tracking-[-0.065em] text-primary">
              The night
              <br />
              <em className="font-normal text-accent">has a map.</em>
            </h1>
          </div>

          <div className="flex max-w-lg flex-col gap-5 lg:pb-2 lg:pl-12">
            <p className="font-serif text-xl leading-relaxed text-primary/85 lg:text-2xl">
              A simple map of great bars, old pubs, and rooftop hangouts in{" "}
              <span className="group relative cursor-help underline decoration-accent decoration-dotted underline-offset-4 font-medium text-primary">
                Wust El Balad
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-[#24332d] text-[#ede7d8] font-mono text-[0.6875rem] uppercase tracking-wider px-2.5 py-1 shadow-md whitespace-nowrap border border-accent">
                  Downtown Cairo
                </span>
              </span>
              , Zamalek, and Dokki. Pick a neighborhood, check the vibe, and grab a drink.
            </p>
            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-accent" />
                {venuesData.features.length} Cairo bars on the map
              </span>
              <Link
                to="/venues"
                className="inline-flex items-center gap-1 text-primary underline underline-offset-4 hover:text-accent"
              >
                Browse full list <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </div>
        </section>

        {/* Interactive Map & Filter Controls */}
        <section id="map" className="relative border-y border-primary/25 bg-card">
          <div className="mx-auto max-w-[1440px] px-5 py-5 lg:px-10">
            {/* Top Bar: Area Tabs + Count */}
            <div className="flex flex-col gap-4 border-b border-primary/20 pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-primary font-semibold mr-1">
                  Neighborhood:
                </span>
                {AREA_FILTERS.map((area) => (
                  <button
                    key={area.slug}
                    type="button"
                    aria-pressed={activeAreaFilter === area.slug}
                    onClick={() => setActiveAreaFilter(area.slug)}
                    className={`min-h-[44px] px-3.5 py-1.5 border font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors ${
                      activeAreaFilter === area.slug
                        ? "border-primary bg-primary text-primary-foreground font-semibold"
                        : "border-primary/30 bg-background/70 text-primary hover:border-primary"
                    }`}
                  >
                    {area.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground">
                <span>{activeAreaName}</span>
                <span>/</span>
                <span className="font-semibold text-primary">
                  {venuesData.features.length} {venuesData.features.length === 1 ? "Bar" : "Bars"}
                </span>
              </div>
            </div>

            {/* Mobile Dropdown Filters */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:hidden">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="price-select"
                  className="flex w-20 items-center gap-1 font-mono text-[0.6875rem] uppercase tracking-wider text-primary"
                >
                  <DollarSign className="size-3.5 text-accent" /> Price
                </label>
                <select
                  id="price-select"
                  value={activePriceFilter}
                  onChange={(e) => setActivePriceFilter(e.target.value)}
                  className="min-h-[44px] flex-1 border border-primary/30 bg-background px-3 py-2 font-mono text-[0.75rem] uppercase text-primary"
                >
                  {PRICE_FILTERS.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="vibe-select"
                  className="flex w-20 items-center gap-1 font-mono text-[0.6875rem] uppercase tracking-wider text-primary"
                >
                  <Tag className="size-3.5 text-accent" /> Mood
                </label>
                <select
                  id="vibe-select"
                  value={activeVibeFilter}
                  onChange={(e) => setActiveVibeFilter(e.target.value)}
                  className="min-h-[44px] flex-1 border border-primary/30 bg-background px-3 py-2 font-mono text-[0.75rem] uppercase text-primary"
                >
                  {VIBE_FILTERS.map((v) => (
                    <option key={v.slug} value={v.slug}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Desktop Pill Filters */}
            <div className="hidden sm:flex flex-col gap-3 pt-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em]">
                <span className="text-muted-foreground flex items-center gap-1 mr-1">
                  <DollarSign className="size-3.5 text-accent" /> Price:
                </span>
                {PRICE_FILTERS.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    aria-pressed={activePriceFilter === p.slug}
                    onClick={() => setActivePriceFilter(p.slug)}
                    className={`min-h-[44px] px-3 py-1 border transition-colors ${
                      activePriceFilter === p.slug
                        ? "border-primary bg-primary text-primary-foreground font-semibold"
                        : "border-primary/30 text-primary/80 hover:border-primary hover:text-primary"
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em]">
                <span className="text-muted-foreground flex items-center gap-1 mr-1">
                  <Tag className="size-3.5 text-accent" /> Mood:
                </span>
                {VIBE_FILTERS.map((v) => (
                  <button
                    key={v.slug}
                    type="button"
                    aria-pressed={activeVibeFilter === v.slug}
                    onClick={() => setActiveVibeFilter(v.slug)}
                    className={`min-h-[44px] px-3 py-1 border transition-colors ${
                      activeVibeFilter === v.slug
                        ? "border-accent bg-accent text-primary-foreground font-semibold"
                        : "border-primary/25 text-primary/80 hover:border-accent hover:text-primary"
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>

            {/* MapLibre Map Container */}
            <div className="mt-4">
              <Suspense
                fallback={
                  <div className="h-[400px] sm:h-[480px] lg:h-[540px] w-full border border-primary/20 bg-[#d1c5a8] flex items-center justify-center font-mono text-xs uppercase tracking-widest text-primary/70">
                    Loading Cairo bar map...
                  </div>
                }
              >
                <MapLibreMap
                  venues={venuesData}
                  selectedVenue={effectiveSelectedFeature}
                  activeArea={activeAreaFilter}
                  onSelectVenue={(venue) => {
                    setSelectedFeature(venue);
                    if (venue) {
                      const idx = carouselVenues.findIndex(
                        (f) => f.properties.id === venue.properties.id
                      );
                      if (idx !== -1) setCarouselIndex(idx);
                    }
                  }}
                />
              </Suspense>
            </div>
          </div>
        </section>

        {/* A Good Place to Begin Section */}
        <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 lg:grid-cols-[0.7fr_1.3fr] lg:px-10 lg:py-20">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <p className="mb-4 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-accent">
                Selected for the night
              </p>
              <h2 className="font-serif text-4xl leading-[0.9] tracking-[-0.05em] text-primary sm:text-5xl lg:text-7xl">
                A good place
                <br />
                <em className="font-normal">to begin.</em>
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              <p className="max-w-xs font-serif text-lg leading-relaxed text-muted-foreground">
                Tap any pin on the map or flip through a few favorites to kick off your evening.
              </p>

              {carouselVenues.length > 1 && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePrevCarousel}
                    className="flex h-11 w-11 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    aria-label="Previous venue"
                  >
                    <ChevronLeft className="size-5" />
                  </button>

                  <span className="font-mono text-[0.75rem] text-primary/80 uppercase tracking-widest">
                    0{safeCarouselIndex + 1} / 0{carouselVenues.length}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextCarousel}
                    className="flex h-11 w-11 items-center justify-center border border-primary/30 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                    aria-label="Next venue"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {selectedProps ? (
            <article className="grid overflow-hidden border border-primary/25 bg-card sm:grid-cols-[0.85fr_1.15fr] min-h-[460px]">
              <div className="relative h-64 sm:h-full bg-[#24332d]/10 overflow-hidden">
                <img
                  src={
                    selectedProps.photo_url ||
                    "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=80"
                  }
                  alt={`${getVenueName(selectedProps)} in ${getVenueAreaLabel(selectedProps)}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 border border-primary/30 bg-background/95 px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-primary">
                  {getVenueAreaLabel(selectedProps)}
                </span>
              </div>

              <div className="flex flex-col justify-between gap-6 p-6 lg:p-8 h-full">
                <div>
                  <div className="mb-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-accent">
                          {selectedProps.category_name}
                        </span>
                        <span className="font-mono text-[0.6875rem] font-bold text-primary border border-primary/30 px-1.5 py-0.5">
                          {selectedProps.price_range}
                        </span>
                      </div>

                      <Link
                        to="/venues"
                        className="border border-primary/30 px-3 min-h-[44px] inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-wider text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        aria-label="Browse all Cairo bars"
                      >
                        <List className="size-3.5" /> All Bars
                      </Link>
                    </div>

                    <div className="w-full">
                      <h3 className="font-serif text-3xl sm:text-4xl leading-tight tracking-[-0.04em] text-primary">
                        {getVenueName(selectedProps)}
                      </h3>
                      {selectedProps.name_ar && (
                        <p className="mt-1 font-serif text-lg text-muted-foreground" lang="ar" dir="rtl">
                          {selectedProps.name_ar}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="max-w-md font-serif text-lg leading-relaxed text-primary/85 line-clamp-4">
                    {getVenueDescription(selectedProps)}
                  </p>
                </div>

                <div>
                  <div className="mb-5 flex flex-wrap gap-2">
                    {selectedProps.vibe_description && (
                      <span className="border border-primary/25 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-primary">
                        {selectedProps.vibe_description}
                      </span>
                    )}

                    {selectedProps.working_hours && (
                      <span className="border border-primary/25 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-primary">
                        <Clock3 className="mr-1 inline size-3 text-accent" /> {selectedProps.working_hours}
                      </span>
                    )}

                    {getVenueAddress(selectedProps) && (
                      <span className="border border-primary/25 px-3 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-primary">
                        <MapPin className="mr-1 inline size-3 text-accent" /> {getVenueAddress(selectedProps)}
                      </span>
                    )}
                  </div>

                  <Link
                    to="/venue/$slug"
                    params={{ slug: selectedProps.slug }}
                    className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-accent hover:text-primary font-semibold"
                  >
                    See full bar page <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 border border-dashed border-primary/30 p-8 text-center">
              <p className="font-mono text-[0.75rem] uppercase tracking-widest text-muted-foreground">
                No bars match those filters right now.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveAreaFilter("all");
                  setActivePriceFilter("all");
                  setActiveVibeFilter("all");
                }}
                className="min-h-[44px] border border-primary bg-primary px-5 py-2 font-mono text-xs uppercase tracking-widest text-primary-foreground hover:bg-accent hover:border-accent"
              >
                Show all bars
              </button>
            </div>
          )}
        </section>

        {/* Bar Hops Trail Banner */}
        <section
          id="bar-hops"
          className="border-y border-primary/25 bg-primary px-5 py-14 text-primary-foreground lg:px-10 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div>
              <p className="mb-4 flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-[#d9a25f]">
                <Sparkles className="size-3.5" /> Cairo Bar Hops
              </p>
              <h2 className="font-serif text-4xl leading-[0.9] tracking-[-0.05em] sm:text-5xl lg:text-7xl">
                Don&apos;t go home
                <br />
                <em className="font-normal text-[#d9a25f]">just yet.</em>
              </h2>
            </div>

            <div className="max-w-lg lg:justify-self-end">
              <p className="mb-6 font-serif text-xl leading-relaxed text-primary-foreground/85">
                Join a small, friendly group as we hop between 4 handpicked bars across
                Downtown, Zamalek, or Dokki. No tourist traps, just good rooms and cold drinks.
              </p>
              <div className="flex flex-wrap items-center gap-5 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-primary-foreground/80">
                <span className="flex items-center gap-2">
                  <Clock3 className="size-4 text-[#d9a25f]" /> 4 hours
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="size-4 text-[#d9a25f]" /> 4 bars
                </span>
                <a
                  href="#subscribe"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#d9a25f] px-4 py-2 text-[#d9a25f] transition-colors hover:bg-[#d9a25f] hover:text-primary"
                >
                  Book or join a hop <ArrowUpRight className="size-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Subscribe, Bar Hop Request & Ground Rules */}
        <div id="our-guide" className="scroll-mt-12">
          <section className="mx-auto max-w-[1440px] px-5 py-14 lg:px-10 lg:py-20">
            <PersonalCrawlCard
              whatsappNumber={CONTACT_CONFIG.WHATSAPP_NUMBER}
              contactEmail={CONTACT_CONFIG.CONTACT_EMAIL}
            />
          </section>
        </div>

        {/* Simple Cairo Bar FAQ (Helpful for visitors + AI search / GEO) */}
        <section id="faq" className="border-t border-primary/25 bg-card/60 px-5 py-14 lg:px-10 lg:py-20">
          <div className="mx-auto max-w-[1440px]">
            <p className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-accent">
              Quick Answers
            </p>
            <h2 className="mb-10 font-serif text-4xl leading-[0.95] tracking-[-0.05em] text-primary sm:text-5xl">
              Good to know before you go.
            </h2>

            <dl className="grid gap-6 md:grid-cols-2">
              {FAQ_ITEMS.map((item) => (
                <div key={item.question} className="border border-primary/20 bg-background p-6">
                  <dt className="font-serif text-2xl font-semibold text-primary">
                    {item.question}
                  </dt>
                  <dd className="mt-2 font-sans text-sm leading-relaxed text-primary/85">
                    {item.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="about" className="border-t border-border px-5 py-8 lg:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <span className="font-serif text-lg font-semibold tracking-[-0.04em] text-primary">
            bar<span className="text-accent">in</span>cairo
          </span>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground">
            <span>Downtown · Zamalek · Dokki · Cairo</span>
            <Link to="/venues" className="hover:text-primary underline underline-offset-4">
              All Bars
            </Link>
            <a href="/llms.txt" className="hover:text-primary underline underline-offset-4">
              llms.txt
            </a>
          </div>
          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-muted-foreground hover:text-primary"
          >
            Back to top <ChevronDown className="ml-1 inline size-3 rotate-180" />
          </a>
        </div>
      </footer>
    </div>
  );
}
