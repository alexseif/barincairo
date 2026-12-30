import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import VenueDetailPage from '@/src/pages/VenueDetailPage'
import * as api from '@/lib/api'

interface MockLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children?: ReactNode
  to?: string
  params?: Record<string, string>
}

vi.mock('@/components/map/MapLibreMap', () => ({
  default: () => <div data-testid="mock-map">Map Component Loaded</div>,
}))

vi.mock('@tanstack/react-router', () => ({
  useParams: () => ({ slug: 'horeya-bar' }),
  Link: ({ children, to, params: _params, ...props }: MockLinkProps) => <a href={to} {...props}>{children}</a>,
}))

const mockVenueDetail: api.GeoJSONFeature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [31.2392, 30.0418] },
  properties: {
    id: 101,
    slug: 'horeya-bar',
    name: 'El Horeya Pub & Cafe',
    area: 'downtown',
    area_name: 'Downtown Cairo',
    description: 'Classic 1930s Downtown beer hall with cold beers.',
    address: '12 El-Horeya Street, Downtown Cairo',
    working_hours: '12:00 PM - 2:00 AM',
    price_range: '$',
    vibe_description: 'High ceilings and old-school vibe',
    photo_url: 'https://example.com/horeya.jpg',
    google_maps_url: 'https://maps.google.com/?q=place_id:101',
    category_slug: 'historic-pub',
    category_name: 'Historic Pub',
    vibes: ['old-times', 'ambient-music'],
  },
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

describe('Venue Detail Page Component Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders bar detail page with full info, title, vibes, address and directions link', async () => {
    vi.spyOn(api, 'fetchVenueBySlug').mockResolvedValue(mockVenueDetail)

    renderWithQueryClient(<VenueDetailPage />)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'El Horeya Pub & Cafe' })).toBeInTheDocument()
    })

    expect(screen.getByText('Classic 1930s Downtown beer hall with cold beers.')).toBeInTheDocument()
    expect(screen.getByText('12 El-Horeya Street, Downtown Cairo')).toBeInTheDocument()
    expect(screen.getAllByText('Historic Pub')[0]).toBeInTheDocument()
    expect(screen.getByText('"High ceilings and old-school vibe"')).toBeInTheDocument()

    const directionsLinks = screen.getAllByRole('link', { name: /directions|google maps/i })
    expect(directionsLinks.length).toBeGreaterThan(0)
    expect(directionsLinks[0]).toHaveAttribute('href', 'https://maps.google.com/?q=place_id:101')
  })

  it('displays not found message when bar slug does not exist', async () => {
    vi.spyOn(api, 'fetchVenueBySlug').mockResolvedValue(null)

    renderWithQueryClient(<VenueDetailPage />)

    await waitFor(() => {
      expect(screen.getByText(/Bar Not Found/i)).toBeInTheDocument()
    })
  })
})
