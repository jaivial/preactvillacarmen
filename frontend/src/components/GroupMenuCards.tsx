import { Link } from 'wouter-preact'
import { groupMenuCourses, priceValue } from '../lib/groupMenus'
import { localized, useI18n } from '../lib/i18n'
import { groupMenuDrinks } from '../lib/menuBeverageNote'
import { initialMenu } from '../lib/prerenderData'
import { menuPath } from '../lib/routes'
import { euros } from '../routes/client/menuPublicHelpers'
import type { GroupMenuDisplay } from '../lib/types'
import './DiscoveryCard.css'

// Local, responsive card photographs documented in docs/group-menu-photos.md.
// Mediterráneo is an illustrative stock photograph; Arrocero and Level use
// Villa Carmen's own paella and scallop dish photographs.
const groupPhotoVersion = '20261028'
const menuPhotos: Record<number, { name: string; alt: Record<'es' | 'en', string>; title?: Record<'es' | 'en', string> }> = {
  1: {
    name: 'paella-marinera-luz-dorada-menu-arrocero',
    alt: {
      es: 'Paella marinera con gambas y pulpo bajo la luz dorada del Menú Arrocero de Alquería Villa Carmen',
      en: 'Seafood paella with prawns and octopus in golden light from the Rice Menu at Alquería Villa Carmen',
    },
    title: {
      es: 'Paella marinera bajo la luz dorada · Menú Arrocero',
      en: 'Seafood paella in golden light · Rice Menu',
    },
  },
  2: { name: 'mediterraneo', alt: { es: 'Fotografía ilustrativa de un plato mediterráneo con verduras para el Menú Mediterráneo', en: 'Illustrative photograph of a Mediterranean dish with vegetables for the Mediterranean Menu' } },
  3: {
    name: 'vieira-gambas-caviar-microbrotes-menu-grupo-level',
    alt: {
      es: 'Vieira con gambas, caviar y microbrotes del Menú de grupo Level de Alquería Villa Carmen',
      en: 'Scallop with prawns, caviar and microgreens from the Group Menu Level at Alquería Villa Carmen',
    },
    title: {
      es: 'Vieira con gambas, caviar y microbrotes · Menú de grupo Level',
      en: 'Scallop with prawns, caviar and microgreens · Group Menu Level',
    },
  },
}

/**
 * Active group menus with price, minimum party, dishes and drinks, all from the
 * catalog. A menu whose details are missing keeps only its name and link.
 * Coordination id: group_menu_reference_v1
 */
export function GroupMenuCards({ menus, mains, testId }: { menus: GroupMenuDisplay[]; mains: number; testId: string }) {
  const { lang, t } = useI18n()
  const es = lang === 'es'
  return <div class="group-menu-comparison">{menus.map((item) => {
    const menu = initialMenu(item.id)
    const title = localized(item.menu_title, item.menu_title_english, lang)
    const photo = menuPhotos[item.id]
    const id = `${testId}-${item.id}`
    const image = photo ? `/images/group-menus/${photo.name}-800.jpg?v=${groupPhotoVersion}` : 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp'
    const srcSet = (extension: string) => photo && [480, 800, 1200].map((width) => `/images/group-menus/${photo.name}-${width}.${extension}?v=${groupPhotoVersion} ${width}w`).join(', ')
    const sizes = '(max-width: 560px) calc(100vw - 40px), (max-width: 900px) calc(50vw - 40px), 400px'
    const minimum = menu?.settings.min_party_size || 0
    return <article key={item.id} class="discovery-card group-menu-card" data-testid={id}>
      <span class="discovery-card__media"><picture>
        {photo ? <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} /> : null}
        <img src={image} srcSet={srcSet('jpg')} sizes={sizes} alt={photo?.alt[lang] || (es ? `Salón de Villa Carmen · ${title}` : `Villa Carmen dining room · ${title}`)} title={photo?.title?.[lang]} width="1200" height="900" loading="lazy" decoding="async" />
      </picture></span>
      <div class="discovery-card__body">
        <h3 class="discovery-card__title">{title}</h3>
        {menu && priceValue(menu) > 0 ? <p class="group-menu-card__price" data-testid={`${id}-price`}>
          <strong>{euros(menu.price, lang)}</strong> {es ? 'por persona' : 'per person'}{minimum > 1 ? (es ? ` · mínimo ${minimum} personas` : ` · minimum ${minimum} people`) : ''}
        </p> : null}
        {menu ? <dl class="group-menu-card__courses" data-testid={`${id}-courses`}>
          {groupMenuCourses(menu, lang, mains).map((course) => <div key={course.id} data-testid={`${id}-course-${course.id}`}>
            <dt>{course.title}</dt>
            <dd><ul>
              {course.dishes.map((dish) => <li key={dish}>{dish}</li>)}
              {course.more ? <li>{es ? `y ${course.more} más en su página` : `and ${course.more} more on its page`}</li> : null}
            </ul></dd>
          </div>)}
          <div data-testid={`${id}-drinks`}><dt>{t('groupMenus.section.beverages')}</dt><dd>{groupMenuDrinks(menu, lang)} {t(menu.settings.included_coffee ? 'groupMenus.coffee.included' : 'groupMenus.coffee.notIncluded')}.</dd></div>
        </dl> : null}
        <Link href={menuPath({ id: item.id, slug: menu?.slug || item.slug, seo_slug: menu?.seo_slug || item.seo_slug })} className="discovery-card__action" data-testid={`${id}-link`}>{es ? `Ver el ${title}` : `View the ${title}`}<span aria-hidden="true"> →</span></Link>
      </div>
    </article>
  })}</div>
}
