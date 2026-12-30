import { useQuery, useMutation } from '@tanstack/react-query'
import {
  fetchVenuesGeoJSON,
  fetchVenueBySlug,
  subscribeUser,
  subscribeWhatsApp,
  type GeoJSONFeatureCollection,
  type GeoJSONFeature,
  type SubscribePayload,
} from '@/lib/api'

export interface VenueFilters {
  area?: string
  category?: string
  price_range?: string
  vibe?: string
}

export function useVenuesQuery(filters?: VenueFilters) {
  return useQuery<GeoJSONFeatureCollection>({
    queryKey: ['venues', filters || {}],
    queryFn: () => fetchVenuesGeoJSON(filters),
    staleTime: 60 * 1000,
  })
}

export function useVenueDetailQuery(slug: string) {
  return useQuery<GeoJSONFeature | null>({
    queryKey: ['venue', slug],
    queryFn: () => fetchVenueBySlug(slug),
    enabled: !!slug,
    staleTime: 60 * 1000,
  })
}

export function useSubscribeMutation() {
  return useMutation({
    mutationFn: (payload: string | SubscribePayload) =>
      typeof payload === 'string' ? subscribeWhatsApp(payload) : subscribeUser(payload),
  })
}
