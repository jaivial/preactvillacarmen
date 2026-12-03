import { Route, Switch } from 'wouter-preact'
import { lazy, Suspense } from 'preact/compat'
import { RouteHead } from './components/RouteHead.tsx'
import { NotFound } from './routes/client/NotFound.tsx'
const BackofficeLayout = lazy(async () => ({ default: (await import('./routes/backoffice/BackofficeLayout.tsx')).BackofficeLayout }))
const BackofficeHome = lazy(async () => ({ default: (await import('./routes/backoffice/BackofficeHome.tsx')).BackofficeHome }))
import { ClientLayout } from './routes/client/ClientLayout.tsx'
import { Bebidas } from './routes/client/Bebidas.tsx'
import { Cafes } from './routes/client/Cafes.tsx'
import { FoodPageGuard } from './routes/client/FoodPageGuard.tsx'
import { Contacto } from './routes/client/Contacto.tsx'
import { Eventos } from './routes/client/Eventos.tsx'
import { CelebrationLanding } from './routes/client/CelebrationLanding.tsx'
import { ArrocesYPaellas } from './routes/client/ArrocesYPaellas.tsx'
import { EditorialResource } from './routes/client/EditorialResource.tsx'
import { Home } from './routes/client/Home.tsx'
import { LegacyMenuRedirect } from './routes/client/LegacyMenuRedirect.tsx'
import { MenuCatalogRoute } from './routes/client/MenuCatalogRoute.tsx'
import { MenusDeGrupos } from './routes/client/MenusDeGrupos.tsx'
import { Postres } from './routes/client/Postres.tsx'
import { Placeholder } from './routes/client/Placeholder.tsx'
const Reservas = lazy(async () => ({ default: (await import('./routes/client/Reservas.tsx')).Reservas }))
import { PrereservaPagoCompletado } from './routes/client/PrereservaPagoCompletado'
import { ModificarReserva } from './routes/client/ModificarReserva.tsx'
import { AvisoLegal } from './routes/client/AvisoLegal.tsx'
import { BookingPolicies } from './routes/client/BookingPolicies.tsx'
import { ConfirmBooking } from './routes/client/ConfirmBooking.tsx'
import { CancelBooking } from './routes/client/CancelBooking.tsx'
import { UpdateRice } from './routes/client/UpdateRice.tsx'
import { ProteccionDatos } from './routes/client/ProteccionDatos.tsx'
import { PoliticaCookies } from './routes/client/PoliticaCookies.tsx'
import { ReservasEspecialesPolitica } from './routes/client/ReservasEspecialesPolitica.tsx'
import { Unsubscribe } from './routes/Unsubscribe.tsx'
import { Vinos } from './routes/client/Vinos.tsx'
import { PlatoPage, VinoPage } from './routes/client/ItemPage.tsx'

// Tarjetas regalo: chunks diferidos para no penalizar el bundle inicial.
const GiftCardsCatalogPage = lazy(() => import('./pages/giftCards/catalog/catalog.tsx').then((m) => ({ default: m.GiftCardsCatalogPage })))
const GiftCardsCheckoutPage = lazy(() => import('./pages/giftCards/checkout/checkout.tsx').then((m) => ({ default: m.GiftCardsCheckoutPage })))
const GiftCardsOrderPage = lazy(() => import('./pages/giftCards/order/order.tsx').then((m) => ({ default: m.GiftCardsOrderPage })))
const GiftCardsMyCardsPage = lazy(() => import('./pages/giftCards/myCards/myCards.tsx').then((m) => ({ default: m.GiftCardsMyCardsPage })))
const GiftCardsRecoverPage = lazy(() => import('./pages/giftCards/myCards/myCards.tsx').then((m) => ({ default: m.GiftCardsRecoverPage })))
const GiftCardsLandingPage = lazy(() => import('./pages/giftCards/landing/landing.tsx').then((m) => ({ default: m.GiftCardsLandingPage })))
const GiftCardQrPage = lazy(() => import('./pages/giftCards/qr/qrVerify.tsx').then((m) => ({ default: m.GiftCardQrPage })))

const giftFallback = <div data-ui="gc-route-fallback" class="gc-page" aria-busy="true" />

function ClientApp() {
  return (
    <ClientLayout>
      <RouteHead />
      <Suspense fallback={giftFallback}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/contacto" component={Contacto} />
        <Route path="/arroces-y-paellas" component={ArrocesYPaellas} />
        <Route path="/guia-arroces-valencianos" component={EditorialResource} />
        <Route path="/checklist-celebraciones" component={EditorialResource} />
        <Route path="/restaurante-albufera-catarroja" component={EditorialResource} />
        <Route path="/eventos" component={Eventos} />
        <Route path="/bodas" component={CelebrationLanding} />
        <Route path="/comuniones" component={CelebrationLanding} />
        <Route path="/bautizos" component={CelebrationLanding} />
        <Route path="/eventos-empresa" component={CelebrationLanding} />
        {/* Coordination id: birthday_landing_v1 */}
        <Route path="/cumpleanos" component={CelebrationLanding} />

        <Route path="/menu/:menuId/:menuSlug" component={MenuCatalogRoute} />
        <Route path="/menu/:menuId" component={MenuCatalogRoute} />
        {/* Coordination id: seo_item_routes_v1 */}
        <Route path="/platos/:slug" component={PlatoPage} />
        <Route path="/vinos/:slug" component={VinoPage} />
        <Route path="/menufindesemana" component={() => <LegacyMenuRedirect target="finde" />} />
        <Route path="/menudeldia" component={() => <LegacyMenuRedirect target="dia" />} />
        <Route path="/menusdegrupos" component={MenusDeGrupos} />
        <Route path="/postres">
          <FoodPageGuard kind="postres">
            <Postres />
          </FoodPageGuard>
        </Route>
        <Route path="/vinos">
          <FoodPageGuard kind="vinos">
            <Vinos />
          </FoodPageGuard>
        </Route>
        <Route path="/cafes">
          <FoodPageGuard kind="cafes">
            <Cafes />
          </FoodPageGuard>
        </Route>
        <Route path="/bebidas">
          <FoodPageGuard kind="bebidas">
            <Bebidas />
          </FoodPageGuard>
        </Route>
        <Route path="/reservas/modificar" component={ModificarReserva} />
        {/* Coordination id: stripe_prereserva_adelanto_v1 */}
        <Route path="/reservas/pago-completado" component={PrereservaPagoCompletado} />
        <Route path="/reservas"><Suspense fallback={null}><Reservas /></Suspense></Route>
        <Route path="/reservas.php"><Suspense fallback={null}><Reservas /></Suspense></Route>
        <Route path="/avisolegal" component={AvisoLegal} />
        <Route path="/avisolegal.html" component={AvisoLegal} />
        <Route path="/booking-policies" component={BookingPolicies} />
        <Route path="/booking_policies.php" component={BookingPolicies} />
        <Route path="/confirm" component={ConfirmBooking} />
        <Route path="/cancel" component={CancelBooking} />
        <Route path="/update-rice" component={UpdateRice} />
        <Route path="/protecciondatos" component={ProteccionDatos} />
        <Route path="/protecciondatos.html" component={ProteccionDatos} />
        <Route path="/politica-cookies" component={PoliticaCookies} />
        <Route path="/reservas-especiales-politica" component={ReservasEspecialesPolitica} />
        <Route path="/reservas-especiales-politica.html" component={ReservasEspecialesPolitica} />
        <Route path="/baja-publicidad" component={Unsubscribe} />
        <Route path="/menusanvalentin" component={() => <Placeholder titleKey="nav.valentine" />} />
        <Route path="/regala" component={() => <Placeholder titleKey="nav.gift" />} />

        <Route path="/tarjetas-regalo" component={GiftCardsCatalogPage} />
        <Route path="/tarjetas-regalo/checkout" component={GiftCardsCheckoutPage} />
        <Route path="/tarjetas-regalo/recuperar" component={GiftCardsRecoverPage} />
        <Route path="/tarjetas-regalo/pedido/:sessionId" component={GiftCardsOrderPage} />
        <Route path="/tarjetas-regalo/t/:token" component={GiftCardsMyCardsPage} />
        <Route path="/tarjetas-regalo/:slug" component={GiftCardsLandingPage} />
        <Route path="/gc/v/:qrToken" component={GiftCardQrPage} />

        <Route component={NotFound} />
      </Switch>
      </Suspense>
    </ClientLayout>
  )
}

function BackofficeApp() {
  return (
    <Suspense fallback={null}>
      <BackofficeLayout>
        <Switch>
          <Route path="/backoffice" component={BackofficeHome} />
          <Route component={() => <Placeholder title="Backoffice" />} />
        </Switch>
      </BackofficeLayout>
    </Suspense>
  )
}

export function App() {
  return (
    <Switch>
      <Route path="/backoffice/:rest*" component={BackofficeApp} />
      <Route component={ClientApp} />
    </Switch>
  )
}
