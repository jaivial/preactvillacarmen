import { useCallback } from 'preact/hooks'
import { Minus, Plus } from 'lucide-react'

/** Pub/QuantityStepper — estados Default/Min/Max/Focus/Disabled. */
export function QuantityStepper(props: {
  value: number
  onChange: (next: number) => void
  min?: number
  max: number
  disabled?: boolean
  label: string
  size?: 'md' | 'sm'
}) {
  const min = props.min ?? 0
  const { onChange, value } = props
  const dec = useCallback(() => onChange(Math.max(min, value - 1)), [onChange, value, min])
  const inc = useCallback(() => onChange(Math.min(props.max, value + 1)), [onChange, value, props.max])
  const atMin = value <= min
  const atMax = value >= props.max
  return (
    <div
      data-ui="pub-quantity-stepper"
      data-state={props.disabled ? 'disabled' : atMax ? 'max' : atMin ? 'min' : 'default'}
      class={`gc-stepper${props.disabled ? ' is-disabled' : ''}${props.size === 'sm' ? ' gc-stepper--sm' : ''}`}
      role="group"
      aria-label={props.label}
    >
      <button data-slot="decrement" type="button" class="gc-stepper__btn" onClick={dec} disabled={props.disabled || atMin} aria-label={`Quitar una (${props.label})`}>
        <Minus data-slot="decrement-icon" size={16} aria-hidden="true" />
      </button>
      <output data-slot="value" class="gc-stepper__value" aria-live="polite">
        {value}
      </output>
      <button data-slot="increment" type="button" class="gc-stepper__btn" onClick={inc} disabled={props.disabled || atMax} aria-label={`Añadir una (${props.label})`}>
        <Plus data-slot="increment-icon" size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
