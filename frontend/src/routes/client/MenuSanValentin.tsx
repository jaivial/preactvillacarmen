import { EditorialLanding } from '../../components/EditorialLanding'
import { useI18n } from '../../lib/i18n'
import { valentineContent, valentineReferenceMenu } from '../../lib/valentineContent'

// Coordination id: valentine_page_v1 - shown by MenuCatalogRoute while the
// backoffice has no published menu with this seo_slug.
export function MenuSanValentin() {
  const { lang } = useI18n()
  const menu = valentineReferenceMenu[lang]
  return (
    <EditorialLanding id="menu-san-valentin" content={valentineContent[lang]}>
      <section class="container editorial-menu" data-testid="valentine-reference-menu" data-coordination-id="valentine_page_v1">
        <h2 data-testid="valentine-reference-title">{menu.title}</h2>
        <p class="editorial-lead" data-testid="valentine-reference-note">{menu.note}</p>
        <div class="editorial-dishes" data-testid="valentine-reference-courses">
          {menu.courses.map((course) => (
            <article key={course.id} data-testid={`valentine-course-${course.id}`}>
              <h3 data-testid={`valentine-course-title-${course.id}`}>{course.title}</h3>
              <ul data-testid={`valentine-course-dishes-${course.id}`}>
                {course.dishes.map((dish, index) => (
                  <li key={dish.text} data-testid={`valentine-dish-${course.id}-${index}`}>
                    {dish.name ? <strong data-testid={`valentine-dish-name-${course.id}-${index}`}>{dish.name}: </strong> : null}{dish.text}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </EditorialLanding>
  )
}
