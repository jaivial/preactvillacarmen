import { useCallback } from 'preact/hooks'
import type { JSX } from 'preact'

export type BuyerFormValue = {
  name: string
  phone: string
  email: string
  recipientName: string
  senderName: string
  dedication: string
  acceptTerms: boolean
  sendToRecipient: boolean
  recipientEmail: string
}

export type BuyerFormErrors = Partial<Record<keyof BuyerFormValue, string>>

export const EMPTY_BUYER: BuyerFormValue = {
  name: '',
  phone: '',
  email: '',
  recipientName: '',
  senderName: '',
  dedication: '',
  acceptTerms: false,
  sendToRecipient: false,
  recipientEmail: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateBuyer(v: BuyerFormValue): BuyerFormErrors {
  const e: BuyerFormErrors = {}
  if (v.name.trim().length < 2) e.name = 'Indica tu nombre y apellidos'
  if (!/^\+?[\d\s-]{9,}$/.test(v.phone.trim())) e.phone = 'Teléfono no válido'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Correo electrónico no válido'
  if (v.dedication.length > 140) e.dedication = 'Máximo 140 caracteres'
  if (v.sendToRecipient && !EMAIL_RE.test(v.recipientEmail.trim())) e.recipientEmail = 'Email del destinatario no válido'
  if (!v.acceptTerms) e.acceptTerms = 'Debes aceptar las condiciones'
  return e
}

type FieldProps = {
  id: keyof BuyerFormValue
  label: string
  hint?: string
  type?: string
  autoComplete?: string
  placeholder?: string
  value: string
  error?: string
  onInput: (id: keyof BuyerFormValue, value: string) => void
}

function Field(p: FieldProps) {
  const handle = useCallback((ev: JSX.TargetedEvent<HTMLInputElement>) => p.onInput(p.id, ev.currentTarget.value), [p.onInput, p.id])
  const fid = `gc-buyer-${p.id}`
  return (
    <div data-ui="gc-field" data-field={p.id} class={`gc-field${p.error ? ' is-error' : ''}`}>
      <label data-slot="label" for={fid} class="gc-label">{p.label}</label>
      <input
        data-slot="input"
        id={fid}
        class="gc-input"
        type={p.type ?? 'text'}
        autoComplete={p.autoComplete}
        placeholder={p.placeholder}
        value={p.value}
        onInput={handle}
        aria-invalid={!!p.error}
        aria-describedby={`${fid}-hint`}
      />
      <small data-slot="hint" id={`${fid}-hint`} class="gc-hint">{p.error || p.hint || ''}</small>
    </div>
  )
}

/** GC/BuyerForm — Default/Error. */
export function BuyerForm(props: { value: BuyerFormValue; errors: BuyerFormErrors; onChange: (next: BuyerFormValue) => void }) {
  const { value, onChange, errors } = props
  const setField = useCallback((id: keyof BuyerFormValue, v: string | boolean) => onChange({ ...value, [id]: v }), [value, onChange])
  const onDedication = useCallback((ev: JSX.TargetedEvent<HTMLTextAreaElement>) => setField('dedication', ev.currentTarget.value.slice(0, 140)), [setField])
  const onTerms = useCallback((ev: JSX.TargetedEvent<HTMLInputElement>) => setField('acceptTerms', ev.currentTarget.checked), [setField])
  const onSend = useCallback((ev: JSX.TargetedEvent<HTMLInputElement>) => setField('sendToRecipient', ev.currentTarget.checked), [setField])

  return (
    <section data-ui="gc-buyer-form" data-state={Object.keys(errors).length ? 'error' : 'default'} class="gc-panel gc-buyer">
      <h2 data-slot="title" class="gc-panel__title">Tus datos</h2>
      <div data-slot="grid" class="gc-grid2">
        <Field id="name" label="Nombre y apellidos" hint="Aparece en el recibo" autoComplete="name" value={value.name} error={errors.name} onInput={setField} />
        <Field id="phone" label="Teléfono (WhatsApp)" hint="Recibirás las tarjetas por WhatsApp" type="tel" autoComplete="tel" value={value.phone} error={errors.phone} onInput={setField} />
      </div>
      <Field id="email" label="Correo electrónico" hint="Te enviaremos aquí las tarjetas y el recibo" type="email" autoComplete="email" value={value.email} error={errors.email} onInput={setField} />
      <p data-slot="dedication-title" class="gc-label">Dedicatoria (opcional)</p>
      <div data-slot="dedication-grid" class="gc-grid2">
        <Field id="recipientName" label="Para" value={value.recipientName} onInput={setField} />
        <Field id="senderName" label="De" value={value.senderName} onInput={setField} />
      </div>
      <div data-ui="gc-field" data-field="dedication" class={`gc-field${errors.dedication ? ' is-error' : ''}`}>
        <textarea
          data-slot="textarea"
          class="gc-input gc-textarea"
          aria-label="Dedicatoria"
          placeholder="¡Feliz aniversario! (máx. 140 caracteres)"
          maxLength={140}
          value={value.dedication}
          onInput={onDedication}
        />
      </div>
      <div data-slot="terms" class={`gc-check${errors.acceptTerms ? ' is-error' : ''}`}>
        <input data-slot="terms-input" id="gc-buyer-terms" type="checkbox" checked={value.acceptTerms} onChange={onTerms} aria-invalid={!!errors.acceptTerms} required />
        <label data-slot="terms-label" for="gc-buyer-terms">
          He leído y acepto las condiciones de uso de las tarjetas regalo *
        </label>
      </div>
      <div data-slot="send" class="gc-check">
        <input data-slot="send-input" id="gc-buyer-send" type="checkbox" checked={value.sendToRecipient} onChange={onSend} />
        <label data-slot="send-label" for="gc-buyer-send">
          Enviar también al destinatario (email)
        </label>
      </div>
      {value.sendToRecipient ? (
        <Field id="recipientEmail" label="Email del destinatario" type="email" value={value.recipientEmail} error={errors.recipientEmail} onInput={setField} />
      ) : null}
    </section>
  )
}
