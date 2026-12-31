import { Link } from 'wouter-preact'
import type { PublicMenu } from '../../../lib/types'
import { localized, useI18n } from '../../../lib/i18n'
import { publicMenuH1 } from '../menuPublicHelpers'

/**
 * Page of a special menu while its menus are not available yet: same route,
 * content written in the backoffice. The backend renders the same markup.
 *
 * Coordination id: special_menu_schedule_v1
 */
export function SpecialMenuAlternative(props: { menu: PublicMenu; imageUrl: string; headingLevel?: 'h1' | 'h2' }) {
  const { lang } = useI18n()
  const Heading = props.headingLevel || 'h1'
  const title = publicMenuH1(props.menu, lang)
  const paragraphs = localized(props.menu.alternative_text || '', props.menu.alternative_text_english, lang)
    .split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
  return (
    <div class="page menuPage menuPage--special" data-testid="public-special-menu-alternative" data-coordination-id="special_menu_schedule_v1">
      <section class="page-hero" data-testid="public-special-menu-alternative-hero">
        <div class="container" data-testid="public-special-menu-alternative-hero-container">
          <Heading class="page-title" data-testid="public-special-menu-alternative-title">{title}</Heading>
          <div class="specialMenuAlternativeText" data-testid="public-special-menu-alternative-text">
            {paragraphs.map((paragraph, index) => <p key={index} data-testid={`public-special-menu-alternative-paragraph-${index}`}>{paragraph}</p>)}
          </div>
        </div>
      </section>
      <section class="menuBody" data-testid="public-special-menu-alternative-body">
        <div class="container" data-testid="public-special-menu-alternative-body-container">
          {props.imageUrl ? (
            <div class="specialMenuImageContainer" data-testid="public-special-menu-alternative-image-wrap">
              <img class="specialMenuImage" src={props.imageUrl} alt={title} loading="eager" decoding="async" data-testid="public-special-menu-alternative-image" />
            </div>
          ) : null}
          <p data-testid="public-special-menu-alternative-menus"><Link href="/menusdegrupos" className="btn primary" data-testid="public-special-menu-alternative-menus-link">{lang === 'en' ? 'See the available menus' : 'Ver los menús disponibles'}</Link></p>
        </div>
      </section>
    </div>
  )
}
