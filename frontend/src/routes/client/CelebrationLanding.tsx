import { Link, useLocation } from "wouter-preact";
import { CdnGallery } from "../../components/CdnGallery";
import { EditorialLanding } from "../../components/EditorialLanding";
import { EventInquiryForm } from "../../components/EventInquiryForm";
import { GroupMenuCards } from "../../components/GroupMenuCards";
import { celebrationContent } from "../../lib/celebrationContent";
import { familyCelebration } from "../../lib/familyCelebrationContent";
import { celebrationGalleries } from "../../lib/galleryContent";
import { useI18n } from "../../lib/i18n";
import { useGroupMenus } from "../../lib/useGroupMenus";

export function CelebrationLanding() {
  const [pathname] = useLocation();
  const location = pathname.replace(/\/+$/, "");
  const { lang, t } = useI18n();
  // Coordination id: group_menu_reference_v1 - only communions and christenings.
  const family = familyCelebration(location, lang);
  const groupMenus = useGroupMenus(Boolean(family));
  const content =
    family ||
    celebrationContent[location]?.[lang] ||
    celebrationContent["/bodas"][lang];
  const pageId = `celebration-${location.slice(1)}`;
  const menusId = `${pageId}-menus`;
  const gallery = celebrationGalleries[location]?.[lang];
  const defaultEventType =
    location === "/bodas"
      ? "wedding"
      : location === "/comuniones"
        ? "communion"
        : location === "/bautizos"
          ? "baptism" // Coordination id: event_inquiry_type_baptism (public_event_inquiry.go)
        : location === "/eventos-empresa"
          ? "company"
          : location === "/cumpleanos"
            ? "birthday" // Coordination id: birthday_landing_v1
            : "";
  return (
    <EditorialLanding
      content={content}
      id={pageId}
      lead={
        family ? (
          <section class="container group-menu-section" data-testid={menusId}>
            <h2>{family.menus.heading}</h2>
            <p class="group-menu-note" data-testid={`${menusId}-note`}>
              {groupMenus?.length || groupMenus === undefined
                ? family.menus.note
                : family.menus.empty}
            </p>
            {groupMenus?.length ? (
              <GroupMenuCards menus={groupMenus} mains={4} testId={menusId} />
            ) : groupMenus === undefined ? (
              <p data-testid={`${menusId}-loading`}>
                {t("menus.preview.loading")}
              </p>
            ) : (
              <Link
                href="/menusdegrupos"
                className="btn"
                data-testid={`${menusId}-fallback`}
              >
                {family.menus.link}
              </Link>
            )}
          </section>
        ) : null
      }
    >
      {gallery ? (
        <CdnGallery
          id={pageId}
          label={gallery.label}
          items={gallery.items}
          portrait={location === "/eventos-empresa"}
        />
      ) : null}
      <EventInquiryForm key={location} defaultEventType={defaultEventType} />
    </EditorialLanding>
  );
}
