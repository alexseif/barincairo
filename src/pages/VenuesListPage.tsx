import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useVenuesQuery } from '@/lib/hooks'
import { getVenueAreaLabel } from '@/lib/api'
import { usePageSeo } from '@/lib/seo'
import { ExternalLink, MapPin, Clock, Image as ImageIcon, Search, ArrowUpRight } from 'lucide-react'

const AREA_TABS = [
  { slug: 'all', name: 'All Areas' },
  { slug: 'downtown', name: 'Downtown' },
  { slug: 'zamalek', name: 'Zamalek' },
  { slug: 'dokki', name: 'Dokki' },
]

export default function VenuesListPage() {
  const { data, isLoading, error } = useVenuesQuery()
  const [searchTerm, setSearchTerm] = useState('')
  const [areaFilter, setAreaFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const features = useMemo(() => data?.features || [], [data])

  const filteredVenues = useMemo(() => {
    const query = searchTerm.toLowerCase().trim()
    return features.filter((f) => {
      const p = f.properties
      const matchesArea = areaFilter === 'all' || p.area === areaFilter
      const matchesCategory = categoryFilter === 'all' || p.category_slug === categoryFilter
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.address.toLowerCase().includes(query) ||
        getVenueAreaLabel(p).toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query))
      return matchesArea && matchesCategory && matchesSearch
    })
  }, [features, areaFilter, categoryFilter, searchTerm])

  const categories = useMemo(
    () => Array.from(new Set(features.map((f) => f.properties.category_slug).filter(Boolean))),
    [features]
  )

  const itemListSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Cairo Bar Directory (Downtown, Zamalek & Dokki)',
      numberOfItems: features.length,
      itemListElement: features.slice(0, 50).map((f, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: f.properties.name,
        url: `https://barincairo.com/venue/${f.properties.slug}`,
      })),
    }),
    [features]
  )

  usePageSeo({
    title: 'All Bars in Cairo (Downtown, Zamalek & Dokki) - barincairo.com',
    description:
      'Browse every bar, old pub, rooftop, and lounge across Downtown Cairo, Zamalek, and Dokki with opening hours, prices, and map links.',
    canonicalPath: '/venues',
    jsonLd: features.length > 0 ? itemListSchema : null,
  })

  return (
    <div className="min-h-screen bg-[#ede7d8] text-[#24332d] font-sans antialiased pb-20">
      {/* Top Header */}
      <header className="border-b border-[#ad793b]/25 bg-[#fbf9f4] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center text-sm font-mono uppercase tracking-wider text-accent hover:underline"
              >
                ← Back to Map
              </Link>
              <span className="text-xs px-2.5 py-1 bg-[#ad793b]/10 text-accent font-mono uppercase border border-[#ad793b]/25">
                Cairo Bar List
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#24332d]">
              All Bars in Cairo
            </h1>
            <p className="text-xs sm:text-sm text-[#4a554e] mt-0.5">
              Old pubs, rooftops, and late-night hangouts across Downtown, Zamalek, and Dokki.
            </p>
          </div>

          <div className="text-sm font-mono px-3.5 py-2 bg-[#ede7d8] border border-[#24332d]/20 text-[#24332d]">
            Showing <strong className="text-accent">{filteredVenues.length}</strong> of {features.length} bars
          </div>
        </div>
      </header>

      {/* Filter Toolbar */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-[#fbf9f4] p-4 border border-[#24332d]/20 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4a554e]" />
              <label htmlFor="bar-search" className="sr-only">
                Search bars
              </label>
              <input
                id="bar-search"
                type="text"
                placeholder="Search by bar name, street, or vibe..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="min-h-[44px] w-full pl-9 pr-4 py-2 text-sm bg-[#ede7d8]/60 border border-[#24332d]/25 text-[#24332d] placeholder:text-[#4a554e]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {AREA_TABS.map((tab) => (
                <button
                  key={tab.slug}
                  type="button"
                  aria-pressed={areaFilter === tab.slug}
                  onClick={() => setAreaFilter(tab.slug)}
                  className={`min-h-[44px] px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider border transition-colors ${
                    areaFilter === tab.slug
                      ? 'border-[#24332d] bg-[#24332d] text-[#ede7d8]'
                      : 'border-[#24332d]/25 bg-[#ede7d8]/60 text-[#24332d] hover:border-[#24332d]'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              aria-pressed={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
              className={`min-h-[40px] px-3 py-1 text-xs font-mono uppercase border whitespace-nowrap transition-colors ${
                categoryFilter === 'all'
                  ? 'border-accent bg-accent text-[#ede7d8]'
                  : 'border-[#24332d]/20 bg-[#ede7d8]/60 text-[#24332d] hover:border-accent'
              }`}
            >
              All Types
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] px-3 py-1 text-xs font-mono uppercase border whitespace-nowrap transition-colors ${
                  categoryFilter === cat
                    ? 'border-accent bg-accent text-[#ede7d8]'
                    : 'border-[#24332d]/20 bg-[#ede7d8]/60 text-[#24332d] hover:border-accent'
                }`}
              >
                {cat.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Loading / Error States */}
        {isLoading && (
          <div className="py-20 text-center text-[#4a554e] font-serif text-lg">
            Loading Cairo bars...
          </div>
        )}

        {error && (
          <div className="py-12 px-6 bg-red-50 text-red-800 border border-red-200 text-center my-6">
            Could not load bars right now. Please try again in a moment.
          </div>
        )}

        {/* Venues Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filteredVenues.map((feature) => {
            const p = feature.properties
            const [lng, lat] = feature.geometry.coordinates
            const googleSearchMapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`

            return (
              <article
                key={p.slug || p.id}
                className="bg-[#fbf9f4] border border-[#24332d]/20 overflow-hidden hover:border-[#24332d] transition-colors flex flex-col"
              >
                {/* Photo Header */}
                <div className="relative aspect-16/10 bg-[#24332d]/10 overflow-hidden group">
                  {p.photo_url ? (
                    <img
                      src={p.photo_url}
                      alt={`${p.name} in ${getVenueAreaLabel(p)}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#24332d]/40">
                      <ImageIcon className="w-8 h-8 mb-1" />
                      <span className="text-xs">Photo coming soon</span>
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 bg-[#24332d]/90 text-[#ede7d8] text-[11px] font-mono uppercase">
                      {getVenueAreaLabel(p)}
                    </span>
                    <span className="px-2 py-0.5 bg-accent text-[#ede7d8] text-[11px] font-mono font-bold">
                      {p.price_range || '$'}
                    </span>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                      {p.category_name || p.category_slug}
                    </span>
                    <h2 className="font-serif font-bold text-2xl text-[#24332d] leading-tight mt-0.5">
                      <Link
                        to="/venue/$slug"
                        params={{ slug: p.slug }}
                        className="hover:text-accent transition-colors"
                      >
                        {p.name}
                      </Link>
                    </h2>

                    <div className="flex items-center gap-1.5 text-xs text-[#4a554e] mt-2">
                      <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span className="truncate">{p.address}</span>
                    </div>

                    {p.working_hours && (
                      <div className="flex items-center gap-1.5 text-xs text-[#4a554e] mt-1">
                        <Clock className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>{p.working_hours}</span>
                      </div>
                    )}

                    {p.description && (
                      <p className="text-sm text-[#24332d]/85 mt-3 line-clamp-3 leading-relaxed">
                        {p.description}
                      </p>
                    )}

                    {p.vibes && p.vibes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {p.vibes.slice(0, 4).map((vibe) => (
                          <span
                            key={vibe}
                            className="px-2 py-0.5 bg-[#ede7d8] text-[#24332d] text-[10px] font-mono uppercase border border-[#24332d]/15"
                          >
                            {vibe.replace(/-/g, ' ')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-5 pt-3 border-t border-[#24332d]/15 grid grid-cols-2 gap-2">
                    <Link
                      to="/venue/$slug"
                      params={{ slug: p.slug }}
                      className="min-h-[44px] px-3 py-2 bg-[#24332d] hover:bg-accent text-[#ede7d8] font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>Bar Page</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>

                    <a
                      href={p.google_maps_url || googleSearchMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 py-2 bg-[#ede7d8] hover:bg-[#24332d] hover:text-[#ede7d8] text-[#24332d] font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-1 border border-[#24332d]/30 transition-colors"
                    >
                      <span>Directions</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {filteredVenues.length === 0 && !isLoading && (
          <div className="py-16 text-center text-[#4a554e] font-serif text-lg">
            No bars match your search right now. Try clearing a filter.
          </div>
        )}
      </main>
    </div>
  )
}
