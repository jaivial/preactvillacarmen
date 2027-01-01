import type { EditorialContent } from '../components/EditorialLanding'
import type { Lang } from './i18n'
import { OPENING_HOURS } from './restaurant'

// Coordination id: valentine_page_v1 - permanent page, same URL every year.
// Yearly update: this file, the title/description in routes.ts and the date in
// editorial-lastmod.mjs. A backoffice menu with this seo_slug takes the URL over.
export const VALENTINE_PATH = '/menu/menu-san-valentin'

// The 2027 menu is served at lunch from Friday 12 to Sunday 14 February. Dinner
// (21:00 to 23:00) is only a possibility, on the 14th alone, so it stays out of
// the title, description and opening-hours data until the owner confirms it.
const [, , friday, weekend] = OPENING_HOURS
const hours: Record<Lang, string> = {
  es: `el viernes de ${friday.opens} a ${friday.closes}, y el sábado y el domingo de ${weekend.opens} a ${weekend.closes}`,
  en: `${friday.opens} to ${friday.closes} on Friday, and ${weekend.opens} to ${weekend.closes} on Saturday and Sunday`,
}

export const valentineContent: Record<Lang, EditorialContent> = {
  es: {
    kicker: 'Del viernes 12 al domingo 14 de febrero de 2027 · a mediodía',
    title: 'Menú San Valentín: restaurante en Catarroja, Valencia',
    intro: `En Alquería Villa Carmen ofreceremos el menú de San Valentín 2027 del viernes 12 al domingo 14 de febrero, a mediodía: ${hours.es}. Los platos y el precio están por confirmar; el menú de 2026 incluía entrantes al centro, sorbete, plato principal, postre o café especial y una copa de vino. La web admite reservas de mesa con hasta 40 días de antelación; también puedes consultarnos por teléfono o WhatsApp.`,
    image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/saloncondesa1.webp',
    imageAlt: 'Mesa con flores y copas en un salón de Alquería Villa Carmen, Catarroja', imageWidth: 3024, imageHeight: 4032,
    imageCaption: 'Fotografía propia de Alquería Villa Carmen: uno de nuestros salones.',
    links: [{ href: '/reservas', label: 'Reservar mesa' }, { href: '/menu/menu-fin-de-semana', label: 'Menú fin de semana' }, { href: '/contacto', label: 'Contacto y cómo llegar' }],
    sections: [
      { heading: 'Qué días y a qué hora', body: `San Valentín es el domingo 14 de febrero de 2027, y el menú se ofrecerá desde el viernes 12 hasta ese domingo. Será a mediodía, en nuestro horario habitual: ${hours.es}. Estamos en C/ Sequia de Rascanya, 2, Catarroja (Valencia). Solo el domingo 14 es posible que abramos también para cenar, de 21:00 a 23:00, pero está por confirmar y todavía no se puede reservar.` },
      { heading: 'Qué incluye el menú', body: 'Los platos, el precio y las bebidas de 2027 están por confirmar. Los publicaremos en esta misma página. Mientras tanto, más abajo tienes el menú de San Valentín 2026 como referencia.' },
      { heading: 'Cómo reservar', body: 'La web admite reservas con hasta 40 días de antelación. Si todavía no puedes elegir el 12, el 13 o el 14 de febrero, llámanos o escríbenos por WhatsApp al 638 85 72 94.' },
    ],
    faq: [
      { question: '¿Qué día es San Valentín en 2027?', answer: 'Es el domingo 14 de febrero de 2027. Solo ese día es posible que abramos también para cenar, de 21:00 a 23:00, pero está por confirmar y todavía no se puede reservar.' },
      { question: '¿Qué días se ofrecerá el menú de San Valentín 2027?', answer: `Del viernes 12 al domingo 14 de febrero de 2027, a mediodía: ${hours.es}.` },
      { question: '¿Están confirmados los platos y el precio de San Valentín 2027?', answer: 'Todavía no: están por confirmar. El menú de esta página es el de 2026 y sirve solo como referencia: el de 2027 puede ser distinto.' },
      { question: '¿Cómo reservo mesa para San Valentín?', answer: 'Por la web, con hasta 40 días de antelación, o consultándonos por teléfono o WhatsApp en el 638 85 72 94. La web no admite reservas para el mismo día.' },
      { question: '¿Y si tengo alergias o intolerancias?', answer: 'Indícalas al reservar o escríbenos por WhatsApp y te confirmamos las opciones disponibles. La lista de platos de 2026 no detalla los alérgenos.' },
    ],
  },
  en: {
    kicker: 'Friday 12 to Sunday 14 February 2027 · lunch',
    title: 'Valentine’s Day menu at our restaurant in Catarroja, Valencia',
    intro: `Alqueria Villa Carmen will serve its Valentine’s Day 2027 menu at lunch from Friday 12 to Sunday 14 February: ${hours.en}. The dishes and price are still to be confirmed; the 2026 menu included starters to share, sorbet, a main course, dessert or a speciality coffee, and a glass of wine. Tables can be booked online up to 40 days ahead, or you can contact us by phone or WhatsApp.`,
    image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/saloncondesa1.webp',
    imageAlt: 'Table with flowers and glasses in a dining room at Alqueria Villa Carmen, Catarroja', imageWidth: 3024, imageHeight: 4032,
    imageCaption: 'Villa Carmen’s own photograph: one of our dining rooms.',
    links: [{ href: '/reservas', label: 'Book a table' }, { href: '/menu/menu-fin-de-semana', label: 'Weekend menu' }, { href: '/contacto', label: 'Contact and directions' }],
    sections: [
      { heading: 'Dates and opening hours', body: `Valentine’s Day is Sunday 14 February 2027, and the menu will be available from Friday 12 until that Sunday. It will be served at lunch, during our usual hours: ${hours.en}. We are at C/ Sequia de Rascanya, 2, Catarroja (Valencia). On Sunday 14 only, we may also open for dinner, from 21:00 to 23:00, but this is still to be confirmed and cannot be booked yet.` },
      { heading: 'What the menu includes', body: 'The 2027 dishes, price and drinks are still to be confirmed. We will publish them on this page. Meanwhile, the 2026 Valentine’s Day menu is below for reference.' },
      { heading: 'How to book', body: 'You can book online up to 40 days ahead. If you cannot select 12, 13 or 14 February yet, call us or message us on WhatsApp at +34 638 85 72 94.' },
    ],
    faq: [
      { question: 'What day is Valentine’s Day in 2027?', answer: 'It is Sunday 14 February 2027. On that day only, we may also open for dinner, from 21:00 to 23:00, but this is still to be confirmed and cannot be booked yet.' },
      { question: 'When will the 2027 Valentine’s Day menu be available?', answer: `From Friday 12 to Sunday 14 February 2027, at lunch: ${hours.en}.` },
      { question: 'Have the dishes and price for Valentine’s Day 2027 been confirmed?', answer: 'Not yet: they are still to be confirmed. The menu on this page is from 2026 and is for reference only: the 2027 menu may be different.' },
      { question: 'How do I book a table for Valentine’s Day?', answer: 'Online up to 40 days ahead, or by contacting us by phone or WhatsApp on +34 638 85 72 94. Same-day bookings cannot be made online.' },
      { question: 'What if I have allergies or intolerances?', answer: 'Tell us when booking or message us on WhatsApp and we will confirm the available options. The 2026 menu on this page does not list allergens.' },
    ],
  },
}

export type ValentineCourse = { id: string; title: string; dishes: { name?: string; text: string }[] }
export type ValentineReferenceMenu = { title: string; note: string; courses: ValentineCourse[] }

// Dishes as worded on the 2026 menu poster, without its price; sorbet, dessert
// and wine share one block here. "Rochos" is written like that on the poster and
// no allergens are listed there.
export const valentineReferenceMenu: Record<Lang, ValentineReferenceMenu> = {
  es: {
    title: 'Menú de San Valentín 2026, como referencia',
    note: 'Estos son los platos de San Valentín 2026. El menú de 2027 está por confirmar y puede ser distinto.',
    courses: [
      { id: 'starters', title: 'Entrantes al centro', dishes: [
        { name: 'Ensalada «Jardín del amor»', text: 'burrata italiana con corazón de fresas, frambuesas, moras y tomate cherry tricolor.' },
        { name: 'Dúo «Pasión marina»', text: 'vieira rellena de mariscos y rape, bañada en bechamel de bogavante y rochos; erizo de mar, con cremoso de su propia carne y huevas de tinta de calamar.' },
        { text: 'Cesta de panecitos variados.' },
      ] },
      { id: 'main', title: 'Plato principal', dishes: [
        { text: 'Bacalao confitado al tomillo limón, con verduras salteadas y arroz basmati en salsa verde.' },
        { text: 'Carrillada cocinada a baja temperatura al vino tinto y frutos rojos con aroma de canela, sobre parmentier de patata trufada.' },
        { text: 'Lasaña de ternera Angus a la BBQ con bechamel ahumada.' },
        { text: 'Hojaldre de pescado sobre cuna de espinacas, pasas y frutos secos.' },
      ] },
      { id: 'dessert', title: 'Sorbete, postre y vino', dishes: [
        { text: 'Sorbete de limón y hierbabuena.' },
        { text: 'Elige tu postre favorito o café especial.' },
        { text: 'Copa de vino «Ceremonia», Bodega Vicente Gandía.' },
      ] },
    ],
  },
  en: {
    title: 'Valentine’s Day menu 2026, for reference',
    note: 'These are the dishes from Valentine’s Day 2026. The 2027 menu is still to be confirmed and may be different.',
    courses: [
      { id: 'starters', title: 'Starters to share', dishes: [
        { name: '“Jardín del amor” salad', text: 'Italian burrata with a heart of strawberries, raspberries, blackberries and tricolour cherry tomatoes.' },
        { name: '“Pasión marina” duo', text: 'scallop filled with seafood and monkfish, coated in lobster and “rochos” béchamel; sea urchin with a cream of its own flesh and squid-ink roe.' },
        { text: 'Basket of assorted bread rolls.' },
      ] },
      { id: 'main', title: 'Main course', dishes: [
        { text: 'Cod confit with lemon thyme, sautéed vegetables and basmati rice in green sauce.' },
        { text: 'Slow-cooked cheek (carrillada) in red wine and red berries with a hint of cinnamon, on truffled potato parmentier.' },
        { text: 'Barbecue-style Angus beef lasagne with smoked béchamel.' },
        { text: 'Fish in puff pastry on a bed of spinach, raisins and nuts.' },
      ] },
      { id: 'dessert', title: 'Sorbet, dessert and wine', dishes: [
        { text: 'Lemon and mint sorbet.' },
        { text: 'Choose your favourite dessert or a speciality coffee.' },
        { text: 'Glass of “Ceremonia” wine, Bodega Vicente Gandía.' },
      ] },
    ],
  },
}
