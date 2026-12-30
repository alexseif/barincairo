"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMapInstance, Marker as MapLibreMarker } from "maplibre-gl";
import type { GeoJSONFeature, GeoJSONFeatureCollection } from "@/lib/api";
import VenueTooltipCard from "./VenueTooltipCard";

interface MapProps {
  venues: GeoJSONFeatureCollection;
  selectedVenue: GeoJSONFeature | null;
  onSelectVenue: (venue: GeoJSONFeature | null) => void;
  activeArea?: string;
}

const AREA_VIEWS: Record<string, { center: [number, number]; zoom: number; label: string }> = {
  all: { center: [31.2245, 30.0495], zoom: 12.8, label: "Downtown · Zamalek · Dokki" },
  downtown: { center: [31.2395, 30.0472], zoom: 14.3, label: "Downtown Cairo" },
  zamalek: { center: [31.2212, 30.0612], zoom: 14.1, label: "Zamalek" },
  dokki: { center: [31.2098, 30.0435], zoom: 13.7, label: "Dokki" },
};

export default function MapLibreMap({
  venues,
  selectedVenue,
  onSelectVenue,
  activeArea = "all",
}: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMapInstance | null>(null);
  const markersRef = useRef<MapLibreMarker[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  const areaView = AREA_VIEWS[activeArea] || AREA_VIEWS.all;
  const initialViewRef = useRef({
    center:
      venues.features.length === 1
        ? venues.features[0].geometry.coordinates
        : areaView.center,
    zoom: venues.features.length === 1 ? 15.2 : areaView.zoom,
  });

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    let isMounted = true;

    async function initMap() {
      try {
        const maplibre = await import("maplibre-gl");
        import("maplibre-gl/dist/maplibre-gl.css");

        if (!isMounted || !mapContainer.current) return;

        const { center: initialCenter, zoom: initialZoom } = initialViewRef.current;

        const map = new maplibre.Map({
          container: mapContainer.current,
          style: {
            version: 8,
            name: "Cairo Bar Map",
            sources: {
              "osm-tiles": {
                type: "raster",
                tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
                tileSize: 256,
                attribution: "© OpenStreetMap contributors",
              },
            },
            layers: [
              {
                id: "osm-tiles-layer",
                type: "raster",
                source: "osm-tiles",
                minzoom: 0,
                maxzoom: 19,
                paint: {
                  "raster-opacity": 0.55,
                  "raster-contrast": 0.12,
                  "raster-saturation": -0.65,
                },
              },
            ],
          },
          center: initialCenter,
          zoom: initialZoom,
          pitch: 0,
        });

        map.addControl(
          new maplibre.NavigationControl({ showCompass: false }),
          "bottom-right",
        );

        map.on("load", () => {
          if (!isMounted) return;
          mapRef.current = map;
          setMapLoaded(true);
        });
      } catch (err) {
        console.warn("Map fallback mode active:", err);
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Fly smoothly when user switches neighborhood filter
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || venues.features.length === 1) return;
    const view = AREA_VIEWS[activeArea] || AREA_VIEWS.all;
    mapRef.current.flyTo({ center: view.center, zoom: view.zoom, duration: 750 });
  }, [activeArea, mapLoaded, venues.features.length]);

  // Close tooltip with Escape key
  useEffect(() => {
    if (!selectedVenue) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onSelectVenue(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedVenue, onSelectVenue]);

  // Sync Markers on Map loaded or venues update
  useEffect(() => {
    if (!mapLoaded || !mapRef.current) return;

    const map = mapRef.current;
    let isMounted = true;

    async function renderMarkers() {
      const maplibre = await import("maplibre-gl");
      if (!isMounted) return;

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      venues.features.forEach((feature) => {
        const [lng, lat] = feature.geometry.coordinates;

        const el = document.createElement("button");
        el.type = "button";
        el.className = "group relative cursor-pointer bg-transparent border-0 p-0 focus:outline-none";
        el.style.width = "44px";
        el.style.height = "44px";
        el.style.display = "flex";
        el.style.alignItems = "center";
        el.style.justifyContent = "center";
        el.setAttribute("aria-label", `Show ${feature.properties.name} on the map`);

        const isSelected = selectedVenue?.properties.id === feature.properties.id;

        el.innerHTML = `
          <span class="relative flex items-center justify-center transition-transform duration-200 group-hover:scale-125 ${
            isSelected ? "scale-125 z-20" : "z-10"
          }">
            <span class="block size-6 rounded-full border-2 border-[#ede7d8] ${
              isSelected
                ? "bg-[#24332d] shadow-[0_0_8px_#ad793b]"
                : "bg-[#ad793b] shadow-[0_2px_0_#24332d]"
            }">
              <span class="absolute inset-1 rounded-full border border-[#ede7d8]/60"></span>
            </span>
          </span>
        `;

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          onSelectVenue(feature);
          map.flyTo({ center: [lng, lat], zoom: 15.2, duration: 800 });
        });

        const marker = new maplibre.Marker({ element: el })
          .setLngLat([lng, lat])
          .addTo(map);
        markersRef.current.push(marker);
      });
    }

    renderMarkers();

    return () => {
      isMounted = false;
    };
  }, [mapLoaded, venues, selectedVenue, onSelectVenue]);

  return (
    <div className="relative h-[400px] sm:h-[480px] lg:h-[540px] w-full overflow-hidden border border-primary/20 bg-[#d1c5a8]">
      <div ref={mapContainer} className="h-full w-full" aria-label="Interactive map of bars in Cairo" />
      <span className="pointer-events-none absolute left-3 top-3 z-10 font-mono text-[10px] uppercase tracking-[0.18em] text-primary bg-background/90 px-2.5 py-1 border border-primary/20">
        {areaView.label}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 z-10 font-serif text-lg italic text-primary bg-background/90 px-2.5 py-0.5 border border-primary/20" lang="ar" dir="rtl">
        القاهرة
      </span>

      {selectedVenue && (
        <VenueTooltipCard venue={selectedVenue} onClose={() => onSelectVenue(null)} />
      )}
    </div>
  );
}
