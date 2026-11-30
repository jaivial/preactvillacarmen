import { describe, expect, it } from 'vitest'
import { errorStatus } from './useCatalog'
import { isGiftCardsPath } from '../../components/RouteHead'

describe('gift cards SEO guards', () => {
  it('detects gift card paths whose head is owned by the page', () => {
    expect(isGiftCardsPath('/tarjetas-regalo')).toBe(true)
    expect(isGiftCardsPath('/tarjetas-regalo/menu-grupo-level-1-persona')).toBe(true)
    expect(isGiftCardsPath('/en/tarjetas-regalo')).toBe(true)
    expect(isGiftCardsPath('/tarjetas-regalos')).toBe(false)
    expect(isGiftCardsPath('/carta')).toBe(false)
  })
  it('only reports an HTTP status for real API answers', () => {
    expect(errorStatus(Object.assign(new Error('x'), { status: 404 }))).toBe(404)
    expect(errorStatus(new TypeError('Failed to fetch'))).toBeUndefined()
  })
})
