import { describe, expect, it } from 'vitest'
import { parseInline, parseMarkdown, safeHref } from './markdown'

describe('parseMarkdown', () => {
  it('parses dash lists with bold', () => {
    expect(parseMarkdown('- Válida para **1 persona**\n- Otra')).toEqual([
      { t: 'ul', items: [[{ t: 'text', v: 'Válida para ' }, { t: 'strong', c: [{ t: 'text', v: '1 persona' }] }], [{ t: 'text', v: 'Otra' }]] },
    ])
  })
  it('splits paragraphs and ordered lists', () => {
    const b = parseMarkdown('Hola\nmundo\n\n1. uno\n2. dos')
    expect(b[0]).toEqual({ t: 'p', c: [{ t: 'text', v: 'Hola mundo' }] })
    expect(b[1]).toMatchObject({ t: 'ol' })
  })
  it('parses italic and links', () => {
    expect(parseInline('*a* [web](https://x.com)')).toEqual([
      { t: 'em', c: [{ t: 'text', v: 'a' }] },
      { t: 'text', v: ' ' },
      { t: 'link', href: 'https://x.com', c: [{ t: 'text', v: 'web' }] },
    ])
  })
  it('keeps snake_case words literal', () => {
    expect(parseInline('a_b_c')).toEqual([{ t: 'text', v: 'a_b_c' }])
  })
  it('drops unsafe hrefs and keeps html as text', () => {
    expect(parseInline('[x](javascript:alert)')).toEqual([{ t: 'text', v: 'x' }])
    expect(parseInline('<img src=x onerror=alert(1)>')).toEqual([{ t: 'text', v: '<img src=x onerror=alert(1)>' }])
    expect(safeHref('//evil.com')).toBeNull()
    expect(safeHref('/tarjetas-regalo')).toBe('/tarjetas-regalo')
  })
})
