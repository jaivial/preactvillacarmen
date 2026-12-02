import { describe, it, expect } from 'vitest'
import { qrDataUrl } from './QRCode'

describe('qrDataUrl', () => {
  it('generates an SVG data URL for the QR value', async () => {
    const url = await qrDataUrl('https://example.test/gc/v/01936f00-0000-7000-8000-000000000004')
    expect(url.startsWith('data:image/svg+xml')).toBe(true)
    expect(decodeURIComponent(url)).toContain('<svg')
  })
})
