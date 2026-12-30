import { describe, it, expect } from 'vitest'
import openapi from '../openapi.json'
import { getVenueName, getVenueDescription, getVenueAddress, type VenueProperties } from '@/lib/api'

describe('Backend/Frontend Schema Contract Enforcement', () => {
  const venueSchemaProps = openapi.components.schemas.VenueProperties.properties
  const requiredFields = openapi.components.schemas.VenueProperties.required || []

  it('validates that Symfony backend exports required VenueProperties fields in OpenAPI spec', () => {
    expect(venueSchemaProps).toHaveProperty('name')
    expect(venueSchemaProps).toHaveProperty('area')
    expect(venueSchemaProps).toHaveProperty('area_name')
    expect(venueSchemaProps).toHaveProperty('description')
    expect(venueSchemaProps).toHaveProperty('address')
    expect(venueSchemaProps).toHaveProperty('price_range')
    expect(venueSchemaProps).toHaveProperty('category_slug')
    expect(venueSchemaProps).toHaveProperty('category_name')
    expect(venueSchemaProps).toHaveProperty('vibes')

    expect(requiredFields).toContain('name')
    expect(requiredFields).toContain('address')
    expect(requiredFields).toContain('area')
  })

  it('ensures frontend helper functions extract backend schema properties cleanly', () => {
    const mockFromBackend: VenueProperties = {
      id: 1,
      slug: 'horeya',
      name: "Cap D'Or (El Horeya)",
      area: 'downtown',
      area_name: 'Downtown Cairo',
      description: 'Classic 1930s Downtown pub.',
      address: '12 El-Horeya Street',
      price_range: '$',
      category_slug: 'pub',
      category_name: 'Pub',
      vibes: ['old-times'],
    }

    expect(getVenueName(mockFromBackend)).toBe("Cap D'Or (El Horeya)")
    expect(getVenueDescription(mockFromBackend)).toBe('Classic 1930s Downtown pub.')
    expect(getVenueAddress(mockFromBackend)).toBe('12 El-Horeya Street')
  })
})
