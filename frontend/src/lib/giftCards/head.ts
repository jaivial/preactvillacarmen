/**
 * Gestión mínima de <head> para páginas de tarjetas regalo (title, meta, canonical, og:*, robots, JSON-LD).
 * Devuelve una función de limpieza que restaura el estado previo.
 */
export type HeadSpec = {
  title?: string
  description?: string
  canonical?: string
  robots?: string
  og?: Record<string, string>
  jsonLd?: unknown[]
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string, created: Element[], prev: Array<[Element, string | null]>) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (el) prev.push([el, el.getAttribute('content')])
  else {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    el.setAttribute('data-gc-head', '1')
    document.head.appendChild(el)
    created.push(el)
  }
  el.setAttribute('content', content)
}

export function applyHead(spec: HeadSpec): () => void {
  if (typeof document === 'undefined') return () => {}
  const prevTitle = document.title
  const created: Element[] = []
  const prev: Array<[Element, string | null]> = []
  if (spec.title) document.title = spec.title
  if (spec.description) upsertMeta('name', 'description', spec.description, created, prev)
  if (spec.robots) upsertMeta('name', 'robots', spec.robots, created, prev)
  for (const [k, v] of Object.entries(spec.og || {})) if (v) upsertMeta('property', k, v, created, prev)
  if (spec.canonical) {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = spec.canonical
    link.setAttribute('data-gc-head', '1')
    const existing = document.head.querySelector('link[rel="canonical"]:not([data-gc-head])') as HTMLLinkElement | null
    if (existing) {
      prev.push([existing, existing.getAttribute('href')])
      existing.href = spec.canonical
    } else {
      document.head.appendChild(link)
      created.push(link)
    }
  }
  for (const data of spec.jsonLd || []) {
    const s = document.createElement('script')
    s.type = 'application/ld+json'
    s.setAttribute('data-gc-head', '1')
    s.textContent = JSON.stringify(data).replace(/</g, '\\u003c')
    document.head.appendChild(s)
    created.push(s)
  }
  return () => {
    document.title = prevTitle
    created.forEach((el) => el.remove())
    prev.forEach(([el, v]) => {
      const attr = el.tagName === 'LINK' ? 'href' : 'content'
      if (v == null) el.removeAttribute(attr)
      else el.setAttribute(attr, v)
    })
  }
}
