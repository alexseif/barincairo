import React, { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useVenuesQuery } from '@/lib/hooks'
import { ExternalLink, MapPin, Clock, DollarSign, Image as ImageIcon, Search, Tag } from 'lucide-react'

export default function VenuesListPage() {
  const { data, isLoading, error } = useVenuesQuery()
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const features = data?.features || []

  const filteredVenues = features.filter((f) => {
    const p = f.properties
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = categoryFilter === 'all' || p.category_slug === categoryFilter
    return matchesSearch && matchesCategory
  })

  const categories = Array.from(new Set(features.map((f) => f.properties.category_slug).filter(Boolean)))

  return (
    <div className="min-h-screen bg-[#ede7d8] text-[#24332d] font-sans antialiased pb-20">
      {/* Top Header */}
      <header className="border-b border-[#ad793b]/20 bg-[#fbf9f4] sticky top-0 z-40 shadow-xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Link to="/" className="text-sm font-semibold tracking-wider text-[#ad793b] uppercase hover:underline">
                ← Return to Map
              </Link>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#ad793b]/10 text-[#ad793b] font-medium border border-[#ad793b]/20">
                Audit & Ingestion Review
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#24332d] mt-1">
              Ingested Venues Directory
            </h1>
            <p className="text-xs sm:text-sm text-[#24332d]/70 mt-0.5">
              Review harvested venue coordinates, authentic photography assets, and metadata status.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="text-sm font-medium px-3 py-1.5 bg-[#ede7d8] rounded-lg border border-[#ad793b]/20 text-[#24332d]">
              Total Active Venues: <strong className="text-[#ad793b]">{features.length}</strong>
            </div>
          </div>
        </div>
      </header>

      {/* Filter Toolbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-[#fbf9f4] p-4 rounded-xl border border-[#ad793b]/20 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#24332d]/50" />
            <input
              type="text"
              placeholder="Search by venue name, street, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm bg-[#ede7d8]/50 rounded-lg border border-[#ad793b]/20 text-[#24332d] placeholder:text-[#24332d]/40 focus:outline-hidden focus:ring-2 focus:ring-[#ad793b]/50"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-[#24332d] text-[#ede7d8]'
                  : 'bg-[#ede7d8]/70 text-[#24332d] hover:bg-[#ede7d8]'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs rounded-lg font-medium transition-colors capitalize whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#24332d] text-[#ede7d8]'
                    : 'bg-[#ede7d8]/70 text-[#24332d] hover:bg-[#ede7d8]'
                }`}
              >
                {cat.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Loading / Error States */}
        {isLoading && (
          <div className="py-20 text-center text-[#24332d]/60 font-serif">
            Loading ingested venue records from PostGIS database...
          </div>
        )}

        {error && (
          <div className="py-12 px-6 bg-red-50 text-red-700 rounded-xl border border-red-200 text-center my-6">
            Failed to load venues. Ensure the backend container is running.
          </div>
        )}

        {/* Venues Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filteredVenues.map((feature) => {
            const p = feature.properties
            const [lng, lat] = feature.geometry.coordinates
            const osmMapUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`
            const googleSearchMapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`

            return (
              <div
                key={p.slug || p.id}
                className="bg-[#fbf9f4] rounded-xl border border-[#ad793b]/20 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Media Header */}
                <div className="relative aspect-16/10 bg-[#24332d]/10 overflow-hidden group">
                  {p.photo_url ? (
                    <img
                      src={p.photo_url}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#24332d]/40">
                      <ImageIcon className="w-8 h-8 mb-1" />
                      <span className="text-xs">No image asset</span>
                    </div>
                  )}

                  <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-[#24332d]/85 text-[#ede7d8] text-[11px] font-medium backdrop-blur-xs">
                      {p.category_name || p.category_slug}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#ad793b]/90 text-[#ede7d8] text-[11px] font-medium backdrop-blur-xs">
                      {p.price_range || '$'}
                    </span>
                  </div>

                  {p.photo_url && (
                    <a
                      href={p.photo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-2 right-2 px-2 py-1 rounded bg-[#24332d]/80 text-[#ede7d8] text-[10px] hover:bg-[#24332d] flex items-center gap-1 backdrop-blur-xs"
                      title="Inspect full resolution asset"
                    >
                      <span>Inspect Photo</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>

                {/* Content Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif font-bold text-lg text-[#24332d] leading-tight">
                        <Link to="/venue/$slug" params={{ slug: p.slug }} className="hover:text-[#ad793b] transition-colors">
                          {p.name}
                        </Link>
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[#24332d]/70 mt-2">
                      <MapPin className="w-3.5 h-3.5 text-[#ad793b] shrink-0" />
                      <span className="truncate">{p.address}</span>
                    </div>

                    {p.working_hours && (
                      <div className="flex items-center gap-1.5 text-xs text-[#24332d]/70 mt-1">
                        <Clock className="w-3.5 h-3.5 text-[#ad793b] shrink-0" />
                        <span>{p.working_hours}</span>
                      </div>
                    )}

                    {p.description && (
                      <p className="text-xs text-[#24332d]/80 mt-3 line-clamp-3 leading-relaxed">
                        {p.description}
                      </p>
                    )}

                    {p.vibes && p.vibes.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {p.vibes.map((vibe) => (
                          <span
                            key={vibe}
                            className="px-2 py-0.5 rounded-full bg-[#ede7d8] text-[#24332d]/80 text-[10px] font-medium border border-[#ad793b]/15"
                          >
                            #{vibe}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Coordinates & Links Footer */}
                  <div className="mt-5 pt-3 border-t border-[#ad793b]/15 flex flex-col gap-2">
                    <div className="text-[11px] font-mono text-[#24332d]/70 flex items-center justify-between">
                      <span>Coordinates:</span>
                      <span className="text-[#24332d] font-semibold">
                        {lat.toFixed(6)}, {lng.toFixed(6)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <a
                        href={osmMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-[#ede7d8]/80 hover:bg-[#ede7d8] text-[#24332d] text-xs font-medium flex items-center justify-center gap-1 border border-[#ad793b]/20 transition-colors"
                      >
                        <span>OSM Pin</span>
                        <ExternalLink className="w-3 h-3 text-[#ad793b]" />
                      </a>

                      <a
                        href={p.google_maps_url || googleSearchMapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-[#ede7d8]/80 hover:bg-[#ede7d8] text-[#24332d] text-xs font-medium flex items-center justify-center gap-1 border border-[#ad793b]/20 transition-colors"
                      >
                        <span>Google Map</span>
                        <ExternalLink className="w-3 h-3 text-[#ad793b]" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filteredVenues.length === 0 && !isLoading && (
          <div className="py-16 text-center text-[#24332d]/60 font-serif">
            No venues match your current search or filter criteria.
          </div>
        )}
      </div>
    </div>
  )
}
