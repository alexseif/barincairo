"use client";

import { lazy, Suspense, useMemo } from "react";
import { useParams, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Compass,
  ExternalLink,
  MapPin,
  Phone,
  Tag,
} from "lucide-react";
import { useVenueDetailQuery } from "@/lib/hooks";
import {
  getVenueName,
  getVenueDescription,
  getVenueAddress,
  getVenueAreaLabel,
} from "@/lib/api";
import { usePageSeo } from "@/lib/seo";

const MapLibreMap = lazy(() => import("@/components/map/MapLibreMap"));

export default function VenueDetailPage() {
  const params = useParams({ strict: false }) as { slug?: string };
  const slug = params.slug || "";

  const { data: feature, isLoading, error } = useVenueDetailQuery(slug);

  const props = feature?.properties;
  const coordinates = feature?.geometry?.coordinates || [31.2389, 30.0444];
  const [lng, lat] = coordinates;

  const title = getVenueName(props);
  const description = getVenueDescription(props);
  const address = getVenueAddress(props);
  const areaLabel = getVenueAreaLabel(props);
  const directionsUrl =
    props?.google_maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  const jsonLd = useMemo(() => {
    if (!props) return null;
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BarOrPub",
          name: title,
          description: description || `${title} in ${areaLabel}, Cairo.`,
          url: `https://barincairo.com/venue/${props.slug}`,
          image: props.photo_url
            ? props.photo_url.startsWith("http")
              ? props.photo_url
              : `https://barincairo.com${props.photo_url.startsWith("/") ? props.photo_url : `/${props.photo_url}`}`
            : undefined,
          priceRange: props.price_range,
          telephone: props.phone || undefined,
          sameAs: props.instagram_url ? [props.instagram_url] : undefined,
          address: {
            "@type": "PostalAddress",
            streetAddress: address,
            addressLocality: areaLabel,
            addressRegion: "Cairo",
            addressCountry: "EG",
          },
          geo: {
            "@type": "GeoCoordinates",
            latitude: lat,
            longitude: lng,
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://barincairo.com/" },
            { "@type": "ListItem", position: 2, name: "All Bars", item: "https://barincairo.com/venues" },
            { "@type": "ListItem", position: 3, name: title, item: `https://barincairo.com/venue/${props.slug}` },
          ],
        },
      ],
    };
  }, [props, title, description, areaLabel, address, lat, lng]);

  usePageSeo({
    title: props ? `${title} (${areaLabel}) - barincairo.com` : "Bar Details - barincairo.com",
    description:
      description ||
      (props
        ? `${title} is a ${props.category_name.toLowerCase()} in ${areaLabel}, Cairo. Check hours, prices, vibe, and directions on barincairo.com.`
        : "Explore Cairo bars on barincairo.com."),
    canonicalPath: slug ? `/venue/${slug}` : "/venues",
    jsonLd,
  });

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center gap-4">
          <div className="size-10 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">
            Loading bar info...
          </p>
        </div>
      </main>
    );
  }

  if (error || !feature || !props) {
    return (
      <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6">
        <div className="max-w-md text-center border border-border bg-card p-8 shadow-sm">
          <Compass className="size-10 mx-auto text-accent mb-4" />
          <h1 className="font-serif text-2xl font-semibold text-primary mb-2">
            Bar Not Found
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            We could not find a bar matching &quot;<span className="font-mono">{slug}</span>&quot; on our Cairo map.
          </p>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 border border-primary bg-primary px-5 py-2.5 text-sm font-mono uppercase tracking-wider text-primary-foreground transition-colors hover:bg-accent hover:border-accent"
          >
            <ArrowLeft className="size-4" /> Back to Map
          </Link>
        </div>
      </main>
    );
  }

  const singleFeatureCollection = {
    type: "FeatureCollection" as const,
    features: [feature],
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Header Navigation */}
      <header className="border-b border-border/70 bg-background/95 sticky top-0 z-30">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 lg:px-10">
          <Link to="/" className="group flex items-center gap-3" aria-label="Bar in Cairo home">
            <span className="font-serif text-[1.75rem] font-semibold tracking-[-0.05em] text-primary">
              bar<span className="text-accent">in</span>cairo
            </span>
            <span className="hidden border-l border-border pl-3 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-muted-foreground sm:block">
              Cairo Bar Map
            </span>
          </Link>

          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Back to Map
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="mx-auto max-w-[1200px] px-5 py-8 lg:px-10 lg:py-12">
        {/* Top Breadcrumb & Directions bar */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[0.75rem] uppercase tracking-wider text-muted-foreground">
            <Link to="/" className="hover:text-primary">Cairo</Link>
            <span>/</span>
            <span>{areaLabel}</span>
            <span>/</span>
            <span className="text-primary font-semibold">{props.category_name}</span>
          </div>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 border border-primary px-4 py-2 font-mono text-[0.75rem] uppercase tracking-wider text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Get Directions <ArrowUpRight className="size-3.5" />
          </a>
        </nav>

        {/* Hero & Title Grid */}
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start mb-12">
          {/* Photo Container */}
          <div className="relative aspect-[16/10] overflow-hidden border border-border bg-muted shadow-sm">
            <img
              src={
                props.photo_url ||
                "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80"
              }
              alt={`${title} in ${areaLabel}, Cairo`}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="border border-background/40 bg-background/95 px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-widest text-primary">
                {props.category_name}
              </span>
              <span className="border border-background/40 bg-accent px-3 py-1 font-mono text-[0.6875rem] font-bold uppercase tracking-widest text-accent-foreground">
                {props.price_range}
              </span>
            </div>
          </div>

          {/* Details Column */}
          <div className="flex flex-col justify-between h-full">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl mb-2">
                {title}
              </h1>

              {props.name_ar && (
                <p className="font-serif text-xl text-muted-foreground mb-3" lang="ar" dir="rtl">
                  {props.name_ar}
                </p>
              )}

              {props.vibe_description && (
                <p className="font-serif text-lg italic text-accent mb-5">
                  &quot;{props.vibe_description}&quot;
                </p>
              )}

              {props.vibes && props.vibes.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2">
                  {props.vibes.map((vibe) => (
                    <span
                      key={vibe}
                      className="inline-flex items-center gap-1 border border-border bg-card px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-wider text-foreground"
                    >
                      <Tag className="size-3 text-accent" /> {vibe.replace(/-/g, " ")}
                    </span>
                  ))}
                </div>
              )}

              <div className="prose text-foreground/90 font-sans leading-relaxed mb-8">
                <p>{description || `A fun spot to grab a drink in ${areaLabel}, Cairo.`}</p>
              </div>
            </div>

            {/* Quick Info Box */}
            <div className="border border-border bg-card p-5 space-y-3.5">
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="size-4 shrink-0 text-accent mt-0.5" />
                <div>
                  <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground block mb-0.5">
                    Where to find it
                  </span>
                  <span className="font-medium text-foreground">{address}</span>
                </div>
              </div>

              {props.working_hours && (
                <div className="flex items-start gap-3 text-sm border-t border-border/60 pt-3">
                  <Clock3 className="size-4 shrink-0 text-accent mt-0.5" />
                  <div>
                    <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground block mb-0.5">
                      Opening Hours
                    </span>
                    <span className="font-medium text-foreground">{props.working_hours}</span>
                  </div>
                </div>
              )}

              {props.phone && (
                <div className="flex items-start gap-3 text-sm border-t border-border/60 pt-3">
                  <Phone className="size-4 shrink-0 text-accent mt-0.5" />
                  <div>
                    <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground block mb-0.5">
                      Phone
                    </span>
                    <a href={`tel:${props.phone}`} className="font-medium text-primary underline underline-offset-4 hover:text-accent">
                      {props.phone}
                    </a>
                  </div>
                </div>
              )}

              {props.instagram_url && (
                <div className="flex items-start gap-3 text-sm border-t border-border/60 pt-3">
                  <ExternalLink className="size-4 shrink-0 text-accent mt-0.5" />
                  <div>
                    <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-muted-foreground block mb-0.5">
                      Instagram
                    </span>
                    <a
                      href={props.instagram_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary underline underline-offset-4 hover:text-accent"
                    >
                      Visit Instagram page
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Embedded Map Section */}
        <section className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-primary">
              On the Map
            </h2>
            <span className="font-mono text-[0.75rem] uppercase tracking-widest text-muted-foreground">
              {areaLabel}, Cairo
            </span>
          </div>

          <div className="border border-border">
            <Suspense
              fallback={
                <div className="h-[400px] w-full bg-muted flex items-center justify-center font-mono text-xs text-muted-foreground">
                  Loading map...
                </div>
              }
            >
              <MapLibreMap
                venues={singleFeatureCollection}
                selectedVenue={feature}
                activeArea={props.area || "all"}
                onSelectVenue={() => {}}
              />
            </Suspense>
          </div>
        </section>

        {/* Footer CTA */}
        <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            to="/venues"
            className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[0.75rem] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="size-4" /> See all Cairo bars
          </Link>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 border border-primary bg-primary px-6 py-3 font-mono text-[0.75rem] uppercase tracking-widest text-primary-foreground hover:bg-accent hover:border-accent transition-colors"
          >
            Open in Google Maps <ArrowUpRight className="size-4" />
          </a>
        </div>
      </div>
    </main>
  );
}
