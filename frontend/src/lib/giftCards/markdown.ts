/**
 * Parser mínimo de markdown (conditions_md) → AST plano. Sin HTML: el render
 * construye VNodes, así que cualquier "<script>" del texto se muestra como texto.
 * Soporta: párrafos, listas (- * • / 1.), **negrita**, *cursiva* / _cursiva_, [enlace](url).
 */
export type MdInline =
  | { t: 'text'; v: string }
  | { t: 'strong'; c: MdInline[] }
  | { t: 'em'; c: MdInline[] }
  | { t: 'link'; href: string; c: MdInline[] }
export type MdBlock = { t: 'p'; c: MdInline[] } | { t: 'ul' | 'ol'; items: MdInline[][] }

const UL = /^\s*[-*•]\s+/
const OL = /^\s*\d+[.)]\s+/

/** Solo http(s), mailto, tel y rutas relativas al sitio. */
export function safeHref(raw: string): string | null {
  const href = raw.trim()
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href
  if (/^\/(?!\/)/.test(href) || href.startsWith('#')) return href
  return null
}

export function parseInline(src: string): MdInline[] {
  const out: MdInline[] = []
  let buf = ''
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf })
    buf = ''
  }
  let i = 0
  while (i < src.length) {
    const rest = src.slice(i)
    const prevWord = /\w/.test(src[i - 1] ?? '')
    let m: RegExpMatchArray | null
    if ((m = rest.match(/^\*\*(.+?)\*\*/))) {
      flush()
      out.push({ t: 'strong', c: parseInline(m[1]) })
    } else if ((m = rest.match(/^\[([^\]]+)\]\(([^)\s]+)\)/))) {
      flush()
      const href = safeHref(m[2])
      if (href) out.push({ t: 'link', href, c: parseInline(m[1]) })
      else out.push(...parseInline(m[1]))
    } else if ((m = rest.match(/^\*(?![\s*])(.+?)\*/)) || (!prevWord && (m = rest.match(/^_(?!\s)(.+?)_(?!\w)/)))) {
      flush()
      out.push({ t: 'em', c: parseInline(m[1]) })
    } else {
      buf += rest[0]
      i += 1
      continue
    }
    i += m[0].length
  }
  flush()
  return out
}

export function parseMarkdown(md: string): MdBlock[] {
  const blocks: MdBlock[] = []
  let para: string[] = []
  let list: { t: 'ul' | 'ol'; items: MdInline[][] } | null = null
  const endPara = () => {
    if (para.length) blocks.push({ t: 'p', c: parseInline(para.join(' ')) })
    para = []
  }
  const endList = () => {
    if (list) blocks.push(list)
    list = null
  }
  for (const line of (md || '').split(/\r?\n/)) {
    const kind = UL.test(line) ? 'ul' : OL.test(line) ? 'ol' : null
    if (kind) {
      endPara()
      if (!list || list.t !== kind) {
        endList()
        list = { t: kind, items: [] }
      }
      list.items.push(parseInline(line.replace(kind === 'ul' ? UL : OL, '').trim()))
    } else if (!line.trim()) {
      endPara()
      endList()
    } else if (list && /^\s+/.test(line)) {
      list.items[list.items.length - 1].push({ t: 'text', v: ' ' }, ...parseInline(line.trim()))
    } else {
      endList()
      para.push(line.trim())
    }
  }
  endPara()
  endList()
  return blocks
}
