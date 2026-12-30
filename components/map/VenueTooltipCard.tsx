"use client";

import { ArrowUpRight, Clock3, MapPin, Tag, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  getVenueAddress,
  getVenueAreaLabel,
  getVenueDescription,
  getVenueName,
  type GeoJSONFeature,
} from "@/lib/api";

interface VenueTooltipCardProps {
  venue: GeoJSONFeature;
  onClose: () => void;
}

export default function VenueTooltipCard({ venue, onClose }: VenueTooltipCardProps) {
  const p = venue.properties;
  const [lng, lat] = venue.geometry.coordinates;

  const venueName = getVenueName(p);
  const venueDescription = getVenueDescription(p);
  const venueAddress = getVenueAddress(p);
  const areaLabel = getVenueAreaLabel(p);

  return (
    <div
      role="dialog"
      aria-label={`${venueName} quick details`}
      className="absolute bottom-3 left-3 right-3 z-30 max-h-[75%] overflow-y-auto border-2 border-[#24332d] bg-[#ede7d8] p-4 shadow-[4px_4px_0px_#24332d] sm:bottom-5 sm:left-auto sm:right-5 sm:w-96 sm:p-5"
    >
      {/* Top Header Bar */}
      <div className="mb-2.5 flex items-start justify-between gap-2 border-b border-[#24332d]/20 pb-2">
        <div className="min-w-0">
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-accent">
            {areaLabel} · {p.category_name || "Bar"}
          </span>
          <h3 className="font-serif text-xl font-bold tracking-tight text-[#24332d] leading-snug">
            {venueName}
          </h3>
          {p.name_ar && (
            <p className="font-serif text-sm text-[#24332d]/80" lang="ar" dir="rtl">
              {p.name_ar}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#24332d]/30 text-[#24332d] transition-colors hover:bg-[#24332d] hover:text-[#ede7d8]"
          aria-label="Close tooltip"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Description */}
      {venueDescription && (
        <p className="mb-3 text-xs leading-relaxed text-[#24332d]/90 font-sans line-clamp-3">
          {venueDescription}
        </p>
      )}

      {/* Address & Hours */}
      {venueAddress && (
        <div className="mb-1.5 flex items-center gap-2 font-mono text-[0.6875rem] text-[#24332d]/80">
          <MapPin className="size-3.5 shrink-0 text-accent" />
          <span className="truncate">{venueAddress}</span>
        </div>
      )}

      {p.working_hours && (
        <div className="mb-3 flex items-center gap-2 font-mono text-[0.6875rem] text-[#24332d]/80">
          <Clock3 className="size-3.5 shrink-0 text-accent" />
          <span className="truncate">{p.working_hours}</span>
        </div>
      )}

      {/* Vibe Tags & Price */}
      <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
        <span className="border border-[#24332d]/30 bg-[#24332d]/5 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider text-[#24332d] font-bold">
          {p.price_range}
        </span>
        {p.vibes &&
          p.vibes.slice(0, 4).map((vibe) => (
            <span
              key={vibe}
              className="flex items-center gap-1 border border-[#24332d]/20 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-wider text-[#24332d]/85"
            >
              <Tag className="size-2.5 text-accent" />
              {vibe.replace(/-/g, " ")}
            </span>
          ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2 border-t border-[#24332d]/20 pt-3">
        <Link
          to="/venue/$slug"
          params={{ slug: p.slug }}
          className="flex h-11 flex-1 items-center justify-center gap-1 border border-[#24332d] bg-[#24332d] px-3 font-mono text-[0.6875rem] uppercase tracking-widest text-[#ede7d8] transition-colors hover:bg-accent hover:border-accent"
        >
          View Details
        </Link>
        <a
          href={p.google_maps_url || `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 flex-1 items-center justify-center gap-1 border border-[#24332d] px-3 font-mono text-[0.6875rem] uppercase tracking-widest text-[#24332d] transition-colors hover:bg-[#24332d] hover:text-[#ede7d8]"
        >
          Directions <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </div>
  );
}
