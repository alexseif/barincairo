import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import PersonalCrawlCard from '@/components/ui/PersonalCrawlCard'
import { CONTACT_CONFIG } from '@/lib/config'
import * as api from '@/lib/api'

describe('PersonalCrawlCard Component', () => {
  const defaultProps = {
    whatsappNumber: '+201000000000',
    contactEmail: 'hello@barincairo.com',
  }

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('renders bar hop signup section and all 4 Ground Rules', () => {
    render(<PersonalCrawlCard {...defaultProps} />)

    expect(screen.getByRole('heading', { name: /Know where/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Ground rules/i })).toBeInTheDocument()

    expect(screen.getByText(/Small Groups \(Max 6 to 8 people\):/i)).toBeInTheDocument()
    expect(screen.getByText(/Good Hangouts Over Heavy Drinking:/i)).toBeInTheDocument()
    expect(screen.getByText(/Respect the Neighborhood:/i)).toBeInTheDocument()
    expect(screen.getByText(/Tip Generously:/i)).toBeInTheDocument()
  })

  it('renders WhatsApp CTA link with encoded pre-filled message and target blank', () => {
    render(<PersonalCrawlCard {...defaultProps} />)

    const waLink = screen.getByRole('link', { name: /Chat on WhatsApp/i })
    expect(waLink).toBeInTheDocument()
    expect(waLink).toHaveAttribute('target', '_blank')
    expect(waLink).toHaveAttribute('rel', 'noopener noreferrer')
    expect(waLink.getAttribute('href')).toContain('https://wa.me/201000000000')
    expect(waLink.getAttribute('href')).toContain(encodeURIComponent(CONTACT_CONFIG.DEFAULT_WA_MESSAGE))
    expect(waLink.className).toContain('min-h-[44px]')
  })

  it('renders Email CTA link with mailto and touch target size', () => {
    render(<PersonalCrawlCard {...defaultProps} />)

    const mailLink = screen.getByRole('link', { name: /Send an email/i })
    expect(mailLink).toBeInTheDocument()
    expect(mailLink).toHaveAttribute('target', '_blank')
    expect(mailLink).toHaveAttribute('rel', 'noopener noreferrer')
    expect(mailLink.getAttribute('href')).toContain('mailto:hello%40barincairo.com')
    expect(mailLink.className).toContain('min-h-[44px]')
  })

  it('submits a bar hop request through the inline form', async () => {
    const subSpy = vi.spyOn(api, 'subscribeUser').mockResolvedValue(true)

    render(<PersonalCrawlCard {...defaultProps} />)

    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Nadia' } })
    fireEvent.change(screen.getByLabelText(/WhatsApp Number/i), { target: { value: '+201005556677' } })
    fireEvent.change(screen.getByLabelText(/Which Neighborhood/i), { target: { value: 'zamalek' } })
    fireEvent.click(screen.getByRole('button', { name: /Send Bar Hop Request/i }))

    await waitFor(() => {
      expect(subSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Nadia',
          whatsapp_number: '+201005556677',
          bar_hop_interest: true,
          preferred_area: 'zamalek',
          source: 'bar_hop_form',
        })
      )
    })

    expect(await screen.findByText(/Got it! You're on the list\./i)).toBeInTheDocument()
  })
})
