import { describe, it, expect } from 'vitest'
import { clampQuantity, computeCartTotals, conditionsToItems, nextPollDelay, resolveDateMode } from './format'
import { setLineQuantity } from './cart'
import { mockCatalog } from './mocks'

const products = mockCatalog().products

describe('computeCartTotals', () => {
  it('sums people as quantity × peoplePerCard', () => {
    const t = computeCartTotals([{ productId: 2, quantity: 4 }, { productId: 1, quantity: 2 }], products)
    expect(t).toEqual({ cards: 6, people: 10, totalCents: 43000 })
  })
  it('ignores unknown products and zero quantities', () => {
    expect(computeCartTotals([{ productId: 999, quantity: 3 }, { productId: 1, quantity: 0 }], products)).toEqual({ cards: 0, people: 0, totalCents: 0 })
  })
})

describe('clampQuantity', () => {
  it('clamps between 0 and max', () => {
    expect(clampQuantity(-2, 10)).toBe(0)
    expect(clampQuantity(12, 10)).toBe(10)
    expect(clampQuantity(3.7, 10)).toBe(3)
  })
})

describe('resolveDateMode', () => {
  it('returns required when any product requires a date', () => {
    expect(resolveDateMode([products[0], { ...products[1], requireDateSelection: true }])).toBe('required')
  })
  it('returns none when any product disallows a date', () => {
    expect(resolveDateMode([products[0], { ...products[1], allowDateSelection: false }])).toBe('none')
  })
  it('returns optional by default', () => {
    expect(resolveDateMode([products[0]])).toBe('optional')
  })
})

describe('setLineQuantity', () => {
  it('removes the line when quantity is 0', () => {
    expect(setLineQuantity([{ productId: 1, quantity: 2 }], 1, 0)).toEqual([])
  })
  it('upserts the line', () => {
    expect(setLineQuantity([{ productId: 1, quantity: 2 }], 1, 5)).toEqual([{ productId: 1, quantity: 5 }])
  })
})

describe('conditionsToItems', () => {
  it('strips list markers', () => {
    expect(conditionsToItems('- uno\n• dos\n\n1. tres')).toEqual(['uno', 'dos', 'tres'])
  })
})

describe('nextPollDelay', () => {
  it('starts at 2s and caps at 10s', () => {
    expect(nextPollDelay(0)).toBe(2000)
    expect(nextPollDelay(20)).toBe(10000)
  })
})

import { plural } from './format'
describe('plural', () => {
  it('uses singular for 1', () => {
    expect(plural(1, 'tarjeta', 'tarjetas')).toBe('1 tarjeta')
    expect(plural(2, 'tarjeta', 'tarjetas')).toBe('2 tarjetas')
  })
})
