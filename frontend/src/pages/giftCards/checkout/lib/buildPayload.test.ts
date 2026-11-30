import { describe, it, expect } from 'vitest'
import { buildCheckoutPayload } from './buildPayload'
import { EMPTY_BUYER, validateBuyer } from '../../../../ui/giftcards/BuyerForm'

const buyer = { ...EMPTY_BUYER, name: ' Marcos Pérez ', email: 'm@x.es', phone: '+34 612 345 678', acceptTerms: true }

describe('buildCheckoutPayload', () => {
  it('matches the contract shape and omits optional blocks', () => {
    expect(buildCheckoutPayload([{ productId: 2, quantity: 4 }, { productId: 1, quantity: 0 }], buyer, null)).toEqual({
      items: [{ productId: 2, quantity: 4 }],
      buyer: { name: 'Marcos Pérez', email: 'm@x.es', phone: '+34 612 345 678' },
      acceptTerms: true,
    })
  })
  it('includes booking only when date and time are set', () => {
    expect(buildCheckoutPayload([], buyer, { date: '2027-02-14' }).booking).toBeUndefined()
    expect(buildCheckoutPayload([], buyer, { date: '2027-02-14', time: '14:00' }).booking).toEqual({ date: '2027-02-14', time: '14:00' })
  })
  it('includes recipient, sender and dedication', () => {
    const p = buildCheckoutPayload([], { ...buyer, recipientName: 'Laura', senderName: 'Marcos', dedication: 'Hola', sendToRecipient: true, recipientEmail: 'l@x.es' }, null)
    expect(p.recipient).toEqual({ name: 'Laura', email: 'l@x.es', send: true })
    expect(p.senderName).toBe('Marcos')
    expect(p.dedication).toBe('Hola')
  })
})

describe('validateBuyer', () => {
  it('requires terms and valid email', () => {
    const e = validateBuyer({ ...buyer, email: 'bad', acceptTerms: false })
    expect(e.email).toBe('Correo electrónico no válido')
    expect(e.acceptTerms).toBe('Debes aceptar las condiciones')
  })
  it('passes for a valid buyer', () => {
    expect(validateBuyer(buyer)).toEqual({})
  })
})
