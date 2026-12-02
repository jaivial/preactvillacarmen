import { Gift, CreditCard, Send, ScanLine } from 'lucide-react'

const STEPS = [
  { key: 'choose', icon: Gift, title: 'Elige', text: 'Tipo de tarjeta y cantidad. Cada una indica para cuántas personas es.' },
  { key: 'pay', icon: CreditCard, title: 'Paga seguro', text: 'Con Stripe: tarjeta, Apple Pay o Google Pay.' },
  { key: 'receive', icon: Send, title: 'Recíbela', text: 'Al instante por email y WhatsApp, con PDF y enlace a tus tarjetas.' },
  { key: 'redeem', icon: ScanLine, title: 'Canjéala', text: 'Reserva y enseña el QR en el restaurante.' },
] as const

export function HowItWorks() {
  return (
    <ol data-ui="gc-how" class="gc-how" style={{ listStyle: 'none', padding: 0 }}>
      {STEPS.map(({ key, icon: Icon, title, text }) => (
        <li data-slot="step" data-step={key} key={key} class="gc-how__item">
          <Icon data-slot="step-icon" size={20} aria-hidden="true" />
          <h3 data-slot="step-title">{title}</h3>
          <p data-slot="step-text">{text}</p>
        </li>
      ))}
    </ol>
  )
}
