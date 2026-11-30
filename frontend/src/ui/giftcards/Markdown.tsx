import { useMemo } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { parseMarkdown, type MdInline } from '../../lib/giftCards/markdown'

function renderInline(nodes: MdInline[]): ComponentChildren {
  return nodes.map((n, i) => {
    if (n.t === 'text') return n.v
    if (n.t === 'strong') return <strong data-slot="md-strong" key={i}>{renderInline(n.c)}</strong>
    if (n.t === 'em') return <em data-slot="md-em" key={i}>{renderInline(n.c)}</em>
    const ext = /^https?:/i.test(n.href)
    return (
      <a data-slot="md-link" key={i} href={n.href} target={ext ? '_blank' : undefined} rel={ext ? 'noopener noreferrer nofollow' : undefined}>
        {renderInline(n.c)}
      </a>
    )
  })
}

/** GC/Markdown — render seguro (VNodes, nunca innerHTML) de conditions_md. */
export function Markdown(props: { md: string; class?: string }) {
  const blocks = useMemo(() => parseMarkdown(props.md), [props.md])
  const cls = useMemo(() => (props.class ? `gc-md ${props.class}` : 'gc-md'), [props.class])
  return (
    <div data-ui="gc-markdown" class={cls}>
      {blocks.map((b, i) =>
        b.t === 'p' ? (
          <p data-slot="md-p" key={i}>{renderInline(b.c)}</p>
        ) : b.t === 'ul' ? (
          <ul data-slot="md-ul" key={i}>
            {b.items.map((it, j) => <li data-slot="md-li" key={j}>{renderInline(it)}</li>)}
          </ul>
        ) : (
          <ol data-slot="md-ol" key={i}>
            {b.items.map((it, j) => <li data-slot="md-li" key={j}>{renderInline(it)}</li>)}
          </ol>
        ),
      )}
    </div>
  )
}
