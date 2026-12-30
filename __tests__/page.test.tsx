import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import HomePage from '@/src/pages/HomePage'
import * as api from '@/lib/api'

interface MockLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children?: ReactNode
  to?: string
  params?: Record<string, string>
}

vi.mock('@/components/map/MapLibreMap', () => ({
  default: ({ selectedVenue }: { selectedVenue: api.GeoJSONFeature | null }) => (
    <div data-testid="mock-map">
      Map Component Loaded - {selectedVenue?.properties?.name || 'No selection'}
    </div>
  ),
}))

vi.mock('@tanstack/react-router', () => ({
  useSearch: () => ({ area: 'all', vibe: 'all', price_range: 'all' }),
  useNavigate: () => vi.fn(),
  Link: ({ children, to: _to, params: _params, ...props }: MockLinkProps) => <a {...props}>{children}</a>,
}))

const mockBackendVenuesResponse: api.GeoJSONFeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [31.2392, 30.0418] },
      properties: {
        id: 101,
        slug: 'horeya-bar',
        name: 'El Horeya Pub & Cafe',
        area: 'downtown',
        area_name: 'Downtown Cairo',
        description: 'Classic 1930s Downtown beer hall with cold beers and wooden tables.',
        address: '12 El-Horeya Street, Downtown Cairo',
        working_hours: '12:00 PM - 2:00 AM',
        price_range: '$',
        vibe_description: 'High ceilings and old-school vibe',
        photo_url: 'https://example.com/horeya.jpg',
        category_slug: 'historic-pub',
        category_name: 'Historic Pub',
        vibes: ['old-times', 'ambient-music'],
      },
    },
    {
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [31.2215, 30.061] },
      properties: {
        id: 102,
        slug: 'pub-28',
        name: 'Pub 28',
        area: 'zamalek',
        area_name: 'Zamalek',
        description: 'Cozy neighborhood pub in Zamalek with cold drinks and friendly staff.',
        address: '28 Shagaret El Dor St, Zamalek',
        working_hours: '1:00 PM - 2:00 AM',
        price_range: '$',
        vibe_description: 'Friendly neighborhood pub',
        photo_url: 'https://example.com/pub28.jpg',
        category_slug: 'historic-pub',
        category_name: 'Historic Pub',
        vibes: ['cozy', 'old-times'],
      },
    },
  ],
}

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      {ui}
    </QueryClientProvider>
  )
}

describe('Home Page Component API Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders venue name, description, address, and category from Symfony API', async () => {
    vi.spyOn(api, 'fetchVenuesGeoJSON').mockResolvedValue(mockBackendVenuesResponse)

    renderWithQueryClient(<HomePage />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'El Horeya Pub & Cafe' })).toBeInTheDocument()
    }, { timeout: 3000 })

    expect(
      screen.getByText('Classic 1930s Downtown beer hall with cold beers and wooden tables.')
    ).toBeInTheDocument()
    expect(screen.getByText('12 El-Horeya Street, Downtown Cairo')).toBeInTheDocument()
    expect(screen.getByText('Historic Pub')).toBeInTheDocument()
    expect(screen.getByText('Selected for the night')).toBeInTheDocument()
  })

  it('cycles through featured venues when next/prev buttons are clicked', async () => {
    vi.spyOn(api, 'fetchVenuesGeoJSON').mockResolvedValue(mockBackendVenuesResponse)

    renderWithQueryClient(<HomePage />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'El Horeya Pub & Cafe' })).toBeInTheDocument()
    }, { timeout: 3000 })

    fireEvent.click(screen.getByRole('button', { name: /next venue/i }))
    expect(screen.getByRole('heading', { name: 'Pub 28' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /previous venue/i }))
    expect(screen.getByRole('heading', { name: 'El Horeya Pub & Cafe' })).toBeInTheDocument()
  })

  it('displays helpful reset state when API returns no matching bars', async () => {
    vi.spyOn(api, 'fetchVenuesGeoJSON').mockResolvedValue({
      type: 'FeatureCollection',
      features: [],
    })

    renderWithQueryClient(<HomePage />)

    await waitFor(() => {
      expect(screen.getByText(/No bars match those filters right now/i)).toBeInTheDocument()
    })
  })

  it('renders neighborhood filters for Downtown, Zamalek, and Dokki and avoids technical jargon', () => {
    vi.spyOn(api, 'fetchVenuesGeoJSON').mockResolvedValue(mockBackendVenuesResponse)

    renderWithQueryClient(<HomePage />)

    expect(screen.getByRole('button', { name: 'Downtown' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Zamalek' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dokki' })).toBeInTheDocument()

    const headerWhatsAppLink = screen.getByRole('link', { name: /^WhatsApp$/i })
    expect(headerWhatsAppLink).toHaveAttribute('target', '_blank')
    expect(headerWhatsAppLink.getAttribute('href')).toMatch(/^https:\/\/wa\.me\//)
    expect(screen.queryByText(/spatial/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/GeoJSON/i)).not.toBeInTheDocument()
  })
})
