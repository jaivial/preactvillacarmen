import { useI18n } from '../../lib/i18n'
import { useGroupMenus } from '../../lib/useGroupMenus'
import { GroupLanding } from './GroupLanding'

// The landing links each active group menu to its canonical /menu/<seo_slug>
// page. The old ?menu=ID selector is redirected by the backend, so this page no
// longer repeats a complete menu below the cards or writes numeric URLs.
export function MenusDeGrupos() {
  const { t } = useI18n()
  const groupMenus = useGroupMenus()

  return (
    <div class="page menuPage" data-testid="menusdegrupos-page">
      <GroupLanding menus={groupMenus} />
      {groupMenus === undefined || groupMenus === null || groupMenus.length === 0 ? (
        <section class="menuBody"><div class="container"><div class="menuState" data-testid="menusdegrupos-state">
          {groupMenus === undefined ? t('menus.preview.loading') : groupMenus === null ? t('menu.error') : t('groupMenus.empty')}
        </div></div></section>
      ) : null}
    </div>
  )
}
