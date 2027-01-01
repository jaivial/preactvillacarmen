import type { EditorialContent } from '../components/EditorialLanding'
import { euros } from '../routes/client/menuPublicHelpers'
import { joinList, partyFrom, pricedGroupMenus } from './groupMenus'
import { localized, type Lang } from './i18n'
import { prerenderData } from './prerenderData'
import { OPENING_HOURS, RESTAURANT } from './restaurant'

// Coordination id: group_menu_reference_v1 - communions and christenings have no
// menu of their own: both pages show the active group menus as a reference.
// Prices and minimums always come from the catalog; without it no figure is shown.
// High chairs at 2 €: booking form. Parking and distances: /contacto.
export type FamilyCelebrationContent = EditorialContent & {
  menus: { heading: string; note: string; empty: string; link: string }
}

const weekend = OPENING_HOURS[3]
const address = `${RESTAURANT.street}, ${RESTAURANT.locality}`
const childrenMenu = {
  es: 'Sí, podemos preparar un menú infantil a petición. Dinos cuántos niños vendrán y qué edad tienen al pedir tu propuesta.',
  en: 'Yes, a children’s menu is available on request. Tell us how many children are coming and their ages when you request your proposal.',
}

function facts(lang: Lang) {
  const from = prerenderData().groupMenuFrom
  const menus = pricedGroupMenus()
  const es = lang === 'es'
  return {
    minimum: from && from.minimum > 1 ? from.minimum : 0,
    drinksApart: from?.drinksApart,
    guide: from
      ? es
        ? ` Hay menús de grupo desde ${euros(from.price, lang)} por persona${partyFrom(from.minimum, lang)}${from.drinksApart ? ', con la bebida aparte' : ''}.`
        : ` Group menus start at ${euros(from.price, lang)} per person${partyFrom(from.minimum, lang)}${from.drinksApart ? ', with drinks charged separately' : ''}.`
      : '',
    prices: !from ? '' : joinList(menus.map((menu) => `${localized(menu.menu_title, menu.menu_title_english, lang)} (${euros(menu.price, lang)})`), lang),
    // Worked example with the cheapest menu.
    example: from ? euros(Number(from.price) * 20, lang) : '',
    price: from ? euros(from.price, lang) : '',
  }
}

const communion: Record<Lang, () => FamilyCelebrationContent> = {
  es: () => {
    const { guide, prices, drinksApart } = facts('es')
    return {
      kicker: 'Comuniones en Alquería Villa Carmen', title: 'Comuniones cerca de Valencia: menús y salones en Catarroja',
      intro: `Celebra la comida de comunión en Alquería Villa Carmen, un restaurante con salones y jardines en Catarroja, cerca de Valencia.${guide} Para pedir tu propuesta, rellena el formulario de esta página con la fecha y el número de adultos y niños.`,
      image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp', imageAlt: 'Arreglo floral junto a un ventanal en Alquería Villa Carmen',
      menus: {
        heading: 'Menús de grupo para la comunión: opciones y precios',
        note: 'Estos son nuestros menús de grupo, como referencia: no hay un menú cerrado de comunión. Los platos y el precio final se confirman en tu propuesta.',
        empty: 'Ahora mismo no podemos mostrar los menús de grupo. Pídenos la propuesta con el formulario de esta página.',
        link: 'Ver los menús de grupo',
      },
      links: [{ href: '/menusdegrupos', label: 'Comparar los menús de grupo' }, { href: '/checklist-celebraciones', label: 'Checklist para organizar la comunión' }, { href: '/contacto', label: 'Cómo llegar a Villa Carmen' }],
      sections: [
        { heading: 'Salones y jardines para reunir a la familia', body: 'La alquería tiene salones y jardines. Dinos cuántos seréis y os propondremos el espacio y la distribución de las mesas para ese día.' },
        { heading: 'Cuándo pedir la fecha de la comunión', body: 'Las comuniones se concentran en primavera, así que escríbenos en cuanto conozcáis el día. Abrimos a mediodía, de jueves a domingo.' },
        { heading: 'Qué contarnos para preparar la propuesta', items: ['Fecha y hora aproximada.', 'Número de adultos y de niños.', 'Menú de grupo que más os gusta.', 'Alergias, intolerancias y detalles de montaje.'] },
      ],
      faq: [
        { question: '¿Cuánto cuesta el menú de una comunión?', answer: prices
          ? `Los menús de grupo tienen estos precios por persona: ${prices}. ${drinksApart ? 'La bebida y los suplementos de algunos platos van aparte.' : 'Algunos platos llevan suplemento.'}`
          : 'Depende del menú de grupo que elijáis, de la bebida y de los platos con suplemento. Pídenos la propuesta con la fecha y el número de invitados.' },
        { question: '¿Hay menú infantil para los niños de la comunión?', answer: childrenMenu.es },
        { question: '¿Podemos ver los salones antes de decidir?', answer: 'Sí, pide una cita desde Contacto y te diremos qué día puedes venir a ver el espacio.' },
        { question: '¿Qué hacemos si un invitado tiene alergias o intolerancias?', answer: 'Indícalo al pedir la propuesta. El equipo revisará con vosotros los alérgenos de cada plato y las opciones posibles.' },
        { question: '¿Dónde se celebra la comida?', answer: `En ${address}, en el límite con Albal y a unos 8 km en línea recta del centro de Valencia. Hay aparcamiento junto al restaurante.` },
      ],
    }
  },
  en: () => {
    const { guide, prices, drinksApart } = facts('en')
    return {
      kicker: 'Communions at Alqueria Villa Carmen', title: 'Communion lunches near Valencia: menus and rooms in Catarroja',
      intro: `Hold your communion lunch at Alqueria Villa Carmen, a restaurant with rooms and gardens in Catarroja, near Valencia.${guide} To request a proposal, fill in the form on this page with your date and the number of adults and children.`,
      image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp', imageAlt: 'Flower arrangement beside a window at Alqueria Villa Carmen',
      menus: {
        heading: 'Group menus for your communion lunch: options and prices',
        note: 'These are our group menus, shown as a reference: there is no set communion menu. Your proposal confirms the dishes and the final price.',
        empty: 'We cannot show the group menus right now. Request your proposal with the form on this page.',
        link: 'View the group menus',
      },
      links: [{ href: '/menusdegrupos', label: 'Compare the group menus' }, { href: '/checklist-celebraciones', label: 'Communion planning checklist' }, { href: '/contacto', label: 'Directions to Villa Carmen' }],
      sections: [
        { heading: 'Rooms and gardens for the whole family', body: 'The alqueria has rooms and gardens. Tell us how many of you are coming and we will suggest the space and table layout for the day.' },
        { heading: 'When to ask for your communion date', body: 'Most communions take place in spring, so write to us as soon as you know the day. We open for lunch, Thursday to Sunday.' },
        { heading: 'What to tell us for your proposal', items: ['Date and approximate time.', 'Number of adults and children.', 'The group menu you like best.', 'Allergies, intolerances and layout details.'] },
      ],
      faq: [
        { question: 'How much does a communion menu cost?', answer: prices
          ? `The group menus have these prices per person: ${prices}. ${drinksApart ? 'Drinks are charged separately, and so are dishes with a supplement.' : 'Some dishes have a supplement.'}`
          : 'It depends on the group menu you choose, the drinks and any dishes with a supplement. Request a proposal with your date and guest count.' },
        { question: 'Is there a children’s menu for communions?', answer: childrenMenu.en },
        { question: 'Can we see the rooms before deciding?', answer: 'Yes, ask for an appointment through Contact and we will tell you which day you can come and see the space.' },
        { question: 'What if a guest has allergies or intolerances?', answer: 'Tell us when you request the proposal. Our team will go through the allergens in each dish and the possible options with you.' },
        { question: 'Where is the lunch held?', answer: `At ${address}, on the border with Albal and about 8 km from Valencia city centre as the crow flies. There is parking next to the restaurant.` },
      ],
    }
  },
}

const christening: Record<Lang, () => FamilyCelebrationContent> = {
  es: () => {
    const { guide, prices, minimum, drinksApart, example, price } = facts('es')
    return {
      kicker: 'Bautizos en Alquería Villa Carmen', title: 'Bautizos cerca de Valencia: comida familiar en Catarroja',
      intro: `Después de la ceremonia, celebra el bautizo con una comida familiar en Alquería Villa Carmen, en Catarroja, cerca de Valencia.${guide} Pide tu propuesta en el formulario de esta página: dinos el día, la hora de la ceremonia y cuántos seréis.`,
      image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_1.webp', imageAlt: 'Salón decorado con luces y plantas para una celebración familiar en Alquería Villa Carmen',
      menus: {
        heading: 'Qué menú de grupo elegir para el bautizo',
        note: 'No tenemos un menú cerrado de bautizo: estos menús de grupo sirven de referencia. Tu propuesta confirma los platos y el precio final.',
        empty: 'Ahora mismo no podemos mostrar los menús de grupo. Escríbenos con el formulario de esta página y te enviaremos una propuesta.',
        link: 'Ver los menús de grupo',
      },
      links: [{ href: '/menusdegrupos', label: 'Platos y bebidas de los menús de grupo' }, { href: '/checklist-celebraciones', label: 'Checklist para organizar el bautizo' }, { href: '/contacto', label: 'Cómo llegar a Villa Carmen' }],
      sections: [
        { heading: 'De la ceremonia a la mesa', body: `Dinos a qué hora es el bautizo y organizamos la comida a continuación. Los sábados y domingos abrimos de ${weekend.opens} a ${weekend.closes}.` },
        { heading: 'Salón o jardín, según la época', body: 'La alquería tiene salones y jardines. La época del año, la hora y el número de invitados nos ayudan a proponeros dónde poner la mesa.' },
        { heading: 'Datos para pedir la propuesta', items: ['Día y hora de la ceremonia.', 'Adultos, niños y bebés que vendréis.', 'Tronas y carritos.', 'Alergias e intolerancias.'] },
      ],
      faq: [
        { question: '¿Cuál es el precio del menú para un bautizo?', answer: prices
          ? `Depende del menú de grupo: ${prices}, siempre por persona. Por ejemplo, 20 menús de ${price} suman ${example}, sin contar ${drinksApart ? 'bebida ni suplementos' : 'suplementos'}.`
          : 'Depende del menú de grupo que elijáis y de la bebida. Dinos el día y cuántos seréis y te enviaremos la propuesta con el precio.' },
        { question: '¿Podemos ir a comer directamente después de la ceremonia?', answer: 'Sí, siempre que encaje con nuestro horario de mediodía. Indícanos la hora prevista y acordamos contigo cuándo os sentáis a la mesa.' },
        { question: '¿Hay menú infantil para los niños del bautizo?', answer: childrenMenu.es },
        { question: '¿Tenéis tronas? ¿Podemos llevar el carrito?', answer: 'Sí. Tenemos tronas y podéis venir con el carrito. En las reservas de mesa, cada trona lleva un suplemento de 2 €. Dinos cuántas tronas y carritos serán y te lo confirmaremos en la propuesta.' },
        { question: '¿Y si somos pocos para un menú de grupo?', answer: `${minimum ? `Los menús de grupo son a partir de ${minimum} personas. ` : ''}Para un bautizo más pequeño puedes reservar mesa y comer con el menú del día o el de fin de semana.` },
        { question: '¿Se puede aparcar cerca del restaurante?', answer: 'Sí, hay aparcamiento junto al restaurante. Si necesitas una plaza adaptada, consúltanos antes de venir.' },
      ],
    }
  },
  en: () => {
    const { guide, prices, minimum, drinksApart, example, price } = facts('en')
    return {
      kicker: 'Christenings at Alqueria Villa Carmen', title: 'Christening lunches near Valencia: a family meal in Catarroja',
      intro: `After the ceremony, celebrate the christening with a family lunch at Alqueria Villa Carmen in Catarroja, near Valencia.${guide} Request your proposal with the form on this page: tell us the day, the ceremony time and how many of you are coming.`,
      image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_1.webp', imageAlt: 'Room decorated with lights and plants for a family celebration at Alqueria Villa Carmen',
      menus: {
        heading: 'Which group menu to choose for the christening',
        note: 'We have no set christening menu: these group menus are a reference. Your proposal confirms the dishes and the final price.',
        empty: 'We cannot show the group menus right now. Write to us with the form on this page and we will send you a proposal.',
        link: 'View the group menus',
      },
      links: [{ href: '/menusdegrupos', label: 'Dishes and drinks on the group menus' }, { href: '/checklist-celebraciones', label: 'Christening planning checklist' }, { href: '/contacto', label: 'Directions to Villa Carmen' }],
      sections: [
        { heading: 'From the ceremony to the table', body: `Tell us what time the christening is and we will plan lunch to follow. On Saturdays and Sundays we open from ${weekend.opens} to ${weekend.closes}.` },
        { heading: 'Indoors or in the garden, depending on the season', body: 'The alqueria has rooms and gardens. The season, the time and the number of guests help us suggest where to set your table.' },
        { heading: 'Details for your proposal', items: ['Day and time of the ceremony.', 'Adults, children and babies coming.', 'High chairs and prams.', 'Allergies and intolerances.'] },
      ],
      faq: [
        { question: 'What is the price of a christening menu?', answer: prices
          ? `It depends on the group menu: ${prices}, always per person. For example, 20 menus at ${price} come to ${example}, before ${drinksApart ? 'drinks and supplements' : 'supplements'}.`
          : 'It depends on the group menu you choose and the drinks. Tell us the day and how many of you are coming and we will send a proposal with the price.' },
        { question: 'Can we come to lunch straight after the ceremony?', answer: 'Yes, as long as it fits our lunch hours. Tell us the expected time and we will agree with you when to sit down.' },
        { question: 'Is there a children’s menu for christenings?', answer: childrenMenu.en },
        { question: 'Do you have high chairs? Can we bring the pram?', answer: 'Yes. We have high chairs and you can bring your pram. On table bookings, each high chair has a €2 supplement. Tell us how many high chairs and prams to expect and we will confirm it in your proposal.' },
        { question: 'What if there are too few of us for a group menu?', answer: `${minimum ? `Group menus are for ${minimum} people or more. ` : ''}For a smaller christening you can book a table and have the set lunch or the weekend menu.` },
        { question: 'Is there parking near the restaurant?', answer: 'Yes, there is parking next to the restaurant. If you need an accessible space, ask us before you come.' },
      ],
    }
  },
}

const pages: Record<string, Record<Lang, () => FamilyCelebrationContent>> = { '/comuniones': communion, '/bautizos': christening }

export function familyCelebration(path: string, lang: Lang): FamilyCelebrationContent | undefined {
  return pages[path]?.[lang]()
}
