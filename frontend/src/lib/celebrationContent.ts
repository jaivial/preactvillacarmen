import type { EditorialContent } from '../components/EditorialLanding'
import { familyCelebration } from './familyCelebrationContent'
import type { Lang } from './i18n'

export const celebrationContent: Record<string, Record<Lang, EditorialContent>> = {
  '/bodas': {
    es: {
      kicker: 'Celebraciones en Alquería Villa Carmen',
      title: 'Bodas en Catarroja: salones y jardines',
      intro: 'Vuestra boda en Catarroja, cerca de Valencia, se construye con vuestro ritmo, vuestros invitados y vuestro estilo. En Villa Carmen ponemos los salones, los jardines, la cocina mediterránea y un equipo que os acompaña desde la primera propuesta.',
      image: 'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_2.webp',
      imageAlt: 'Celebración de boda en los espacios de Alquería Villa Carmen',
      links: [{ href: '/contacto', label: 'Cómo llegar y pedir información' }, { href: '/menusdegrupos', label: 'Menús de grupos con precio por persona' }, { href: '/checklist-celebraciones', label: 'Checklist para tu celebración' }],
      sections: [
        { heading: 'Ceremonia, cóctel y banquete en un mismo entorno', body: 'Podemos plantear la celebración entre jardines y salones según la fecha, el número de invitados y el ambiente que busquéis. La distribución definitiva se acuerda con el equipo para que cada momento tenga su espacio.' },
        { heading: 'Una propuesta gastronómica para compartir', body: 'La cocina mediterránea y los arroces forman parte de la identidad de la casa. Revisad los menús publicados y contadnos vuestras preferencias; el equipo os orientará sobre platos, bebidas, suplementos y alérgenos.' },
        { heading: 'Qué confirmar antes de decidir', body: 'Pedid por escrito el aforo para vuestro montaje, los espacios de ceremonia y banquete que se puedan usar, la alternativa en caso de lluvia, horarios, exclusividad si se ofrece, precio, señal y cancelación. Estos puntos se acuerdan para cada boda; no se dan por incluidos.' },
        { heading: 'Del primer contacto al montaje del día', body: 'Contadnos la fecha, el aforo previsto y cómo imagináis la ceremonia y la comida. Después concretaremos disponibilidad, espacios, recorrido de la celebración, montaje y condiciones por escrito.', items: ['Primera conversación y comprobación de disponibilidad.', 'Propuesta de espacio, menú y organización.', 'Confirmación de invitados, montaje y necesidades especiales.'] },
      ],
      faq: [
        { question: '¿Cuántos invitados pueden asistir?', answer: 'No aplicamos una cifra genérica a todas las bodas. La capacidad depende del salón, los espacios elegidos y el montaje; consúltanos con tu fecha y aforo previsto.' },
        { question: '¿Podemos celebrar la ceremonia y el banquete aquí?', answer: 'Disponemos de jardines y salones y podemos estudiar una celebración completa. El equipo confirmará los espacios y el montaje posibles para vuestra fecha.' },
        { question: '¿Cómo pedimos una propuesta?', answer: 'Escríbenos desde Contacto con la fecha, número aproximado de invitados y tipo de celebración. También puedes consultar antes los menús de grupos y nuestros arroces.' },
      ],
    },
    en: {
      kicker: 'Celebrations at Alqueria Villa Carmen', title: 'Weddings in Catarroja',
      intro: 'Your wedding in Catarroja, near Valencia, should follow your pace, your guests and your style. Villa Carmen offers rooms, gardens, Mediterranean cuisine and a team to guide you from the first proposal.',
      image: 'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_2.webp', imageAlt: 'Wedding celebration at Alqueria Villa Carmen',
      links: [{ href: '/contacto', label: 'Directions and enquiries' }, { href: '/menusdegrupos', label: 'Group menus with price per person' }, { href: '/checklist-celebraciones', label: 'Celebration checklist' }],
      sections: [
        { heading: 'Ceremony, drinks reception and wedding breakfast', body: 'We can plan your celebration across gardens and rooms according to the date, guest count and atmosphere you want. The final layout is agreed with our team so each moment has its own space.' },
        { heading: 'Food made for sharing', body: 'Mediterranean cooking and rice dishes are part of our identity. Browse the published menus and tell us your preferences; we will advise on dishes, drinks, supplements and allergens.' },
        { heading: 'What to confirm before deciding', body: 'Request written confirmation of capacity for your layout, ceremony and meal spaces, a wet-weather alternative, times, exclusivity if offered, price, deposit and cancellation. These are agreed for each wedding and are not automatically included.' },
        { heading: 'From first enquiry to the day itself', body: 'Tell us your date, estimated guest count and how you picture the ceremony and meal. We will then confirm availability, spaces, flow, layout and written terms.', items: ['Initial conversation and availability check.', 'Space, menu and planning proposal.', 'Confirmation of guests, layout and special requirements.'] },
      ],
      faq: [
        { question: 'How many guests can attend?', answer: 'There is no single figure for every wedding. Capacity depends on the room, chosen spaces and layout; ask us with your date and estimated guest count.' },
        { question: 'Can we hold both ceremony and meal here?', answer: 'We have gardens and rooms and can consider a complete celebration. Our team will confirm the spaces and layout available for your date.' },
        { question: 'How do we request a proposal?', answer: 'Use Contact to send your date, approximate guest count and celebration style. You can also browse group menus and our rice dishes first.' },
      ],
    },
  },
  // Coordination id: birthday_landing_v1 - "cumpleaños Catarroja/Valencia" had no page.
  '/cumpleanos': {
    es: {
      kicker: 'Celebraciones en Alquería Villa Carmen', title: 'Celebrar un cumpleaños en Catarroja',
      intro: 'Celebra tu cumpleaños, el de tus padres o el de los peques con una comida entre jardines en Catarroja, cerca de Valencia. Elige un menú de grupo o una mesa con arroces para compartir y nosotros nos ocupamos del resto.',
      image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_3.webp', imageAlt: 'Salón de Alquería Villa Carmen preparado para una comida de cumpleaños',
      links: [{ href: '/menusdegrupos', label: 'Menús de grupos con precio por persona' }, { href: '/arroces-y-paellas', label: 'Arroces y paellas para compartir' }, { href: '/reservas', label: 'Reservar mesa' }],
      sections: [
        { heading: 'Una comida para celebrar sin preocuparte', body: 'Para un cumpleaños en familia o con amigos puedes reservar mesa con el menú de fin de semana o elegir uno de los menús de grupos publicados, con precio por persona, bebidas y condiciones. Si el grupo es grande o buscas un espacio propio, pídenos una propuesta.' },
        { heading: 'Salones y jardines según el grupo', body: 'La alquería tiene comedor, salones y jardines. Según la fecha, el número de invitados y el horario, te propondremos la ubicación y el montaje adecuados para la celebración.' },
        { heading: 'Arroces y cocina mediterránea para compartir', body: 'La cocina mediterránea y los arroces son la identidad de la casa. Para encargar arroz el mínimo es de dos personas; la paella valenciana se prepara por encargo. Consulta los platos de cada menú antes de reservar.' },
        { heading: 'Qué indicarnos al pedir la propuesta', body: 'Cuéntanos la fecha, cuántos adultos y niños vendréis y cualquier necesidad importante. Confirmaremos disponibilidad, menú, espacio y condiciones por escrito.', items: ['Fecha y horario aproximado.', 'Número de adultos y niños.', 'Alergias, intolerancias o necesidades de montaje.'] },
      ],
      faq: [
        { question: '¿Puedo celebrar un cumpleaños sin menú de grupo?', answer: 'Sí. Para grupos pequeños puedes reservar mesa y comer con el menú del día o el de fin de semana. Los menús de grupos son a partir de seis personas.' },
        { question: '¿Qué días abrís?', answer: 'Abrimos de jueves a domingo a mediodía. Consulta el horario actualizado en Contacto; las fechas festivas pueden tener un horario propio.' },
        { question: '¿Podemos traer la tarta o pedir un detalle especial?', answer: 'Coméntanoslo al pedir la propuesta o al reservar. El equipo te dirá qué es posible para tu fecha antes de confirmar.' },
        { question: '¿Cómo pido una propuesta para un cumpleaños?', answer: 'Rellena el formulario de esta página o escríbenos desde Contacto con la fecha, el número de invitados y lo que te gustaría celebrar.' },
      ],
    },
    en: {
      kicker: 'Celebrations at Alqueria Villa Carmen', title: 'Birthday celebrations in Catarroja',
      intro: 'Celebrate your birthday, your parents’ or the children’s with a meal among the gardens in Catarroja, near Valencia. Choose a group menu or a table with rice dishes to share and we will take care of the rest.',
      image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_3.webp', imageAlt: 'A room at Alqueria Villa Carmen prepared for a birthday meal',
      links: [{ href: '/menusdegrupos', label: 'Group menus with price per person' }, { href: '/arroces-y-paellas', label: 'Rice and paella to share' }, { href: '/reservas', label: 'Book a table' }],
      sections: [
        { heading: 'A celebration meal without the worry', body: 'For a birthday with family or friends you can book a table with the weekend menu or choose one of the published group menus, with price per person, drinks and conditions. For a large group or a space of your own, ask us for a proposal.' },
        { heading: 'Rooms and gardens to suit the group', body: 'The alqueria has a dining room, rooms and gardens. Depending on the date, guest count and timing, we will suggest a suitable location and layout for the celebration.' },
        { heading: 'Rice and Mediterranean food for sharing', body: 'Mediterranean cooking and rice dishes are the identity of the house. Rice orders are for at least two people; Valencian paella is made to order. Check each menu’s dishes before booking.' },
        { heading: 'What to tell us in your enquiry', body: 'Tell us the date, how many adults and children are coming and any important needs. We will confirm availability, menu, space and conditions in writing.', items: ['Date and approximate time.', 'Number of adults and children.', 'Allergies, intolerances or layout needs.'] },
      ],
      faq: [
        { question: 'Can I celebrate a birthday without a group menu?', answer: 'Yes. Small groups can book a table and have the set lunch or the weekend menu. Group menus start at six people.' },
        { question: 'Which days are you open?', answer: 'We open Thursday to Sunday for lunch. Check current hours on Contact; festive dates may have their own schedule.' },
        { question: 'Can we bring the cake or ask for something special?', answer: 'Mention it in your enquiry or booking. Our team will tell you what is possible for your date before confirming.' },
        { question: 'How do I request a birthday proposal?', answer: 'Use the form on this page or Contact with your date, guest count and what you would like to celebrate.' },
      ],
    },
  },
  '/eventos-empresa': {    es: {
      kicker: 'Reuniones y celebraciones con cocina mediterránea', title: 'Comidas de empresa en Catarroja, cerca de Valencia',
      intro: 'Organiza una comida de equipo, un encuentro con clientes o la celebración de tu empresa en Villa Carmen, en Catarroja, cerca de Valencia. Combinamos espacios, cocina y coordinación para que el objetivo del encuentro marque la propuesta.',
      image: '/images/discovery/banquete-dorado-800.jpg',
      imageSrcSet: '/images/discovery/banquete-dorado-480.webp 480w, /images/discovery/banquete-dorado-800.webp 800w',
      imageFallbackSrcSet: '/images/discovery/banquete-dorado-480.jpg 480w, /images/discovery/banquete-dorado-800.jpg 800w',
      imageSizes: '(max-width: 800px) calc(100vw - 40px), 1280px',
      imageWidth: 800, imageHeight: 600,
      imageAlt: 'Mesa de banquete dorado preparada para un evento de empresa en Alquería Villa Carmen',
      links: [{ href: '/contacto', label: 'Cómo llegar y pedir información' }, { href: '/menusdegrupos', label: 'Menús de grupos con precio por persona' }, { href: '/checklist-celebraciones', label: 'Checklist para tu celebración' }],
      sections: [
        { heading: 'Un formato para cada encuentro', body: 'No todos los eventos necesitan el mismo montaje. Cuéntanos si se trata de una comida de equipo, presentación, reunión o celebración y revisaremos contigo el uso de salones y jardines.' },
        { heading: 'Menús y condiciones fáciles de consultar', body: 'Las fichas de grupos muestran las propuestas activas, precios por persona, mínimos, bebidas y suplementos. El equipo confirmará la selección final, los horarios y las necesidades alimentarias.' },
        { heading: 'Comidas y cenas de empresa de Navidad', body: 'Consulta el menú de grupos de Navidad publicado en Menús de grupos y escríbenos con la fecha y el número de asistentes. El horario ordinario es a mediodía; las cenas y otros horarios requieren confirmación expresa del equipo.' },
        { heading: 'Qué incluir en la solicitud de empresa', body: 'Indica fecha, asistentes y horario, si necesitáis factura, una distribución concreta o equipo para presentaciones. La propuesta debe confirmar qué está incluido, suplementos, señal y cancelación. No se garantiza equipamiento ni un horario extraordinario sin confirmación.' },
        { heading: 'Una propuesta ajustada a vuestro programa', body: 'Envíanos fecha, horario, asistentes, objetivo del evento y cualquier necesidad técnica o de montaje. Con esa información podremos valorar el espacio y responder con una propuesta concreta; cualquier equipamiento especial se confirma previamente.' },
      ],
      faq: [
        { question: '¿Podemos celebrar una comida de equipo entre semana?', answer: 'Consúltanos la fecha y el horario. La disponibilidad depende del calendario del restaurante y de otros eventos ya confirmados.' },
        { question: '¿Hay equipamiento para presentaciones?', answer: 'Indícanos qué necesitas. No damos por incluido ningún equipamiento audiovisual: el equipo confirmará lo disponible y las opciones para vuestro montaje.' },
        { question: '¿Cómo solicitamos un presupuesto?', answer: 'Utiliza Contacto e incluye fecha, asistentes, tipo de evento, horario y necesidades. Podéis enlazar el menú de grupos que mejor encaje como referencia.' },
      ],
    },
    en: {
      kicker: 'Meetings and celebrations with Mediterranean cuisine', title: 'Company lunches in Catarroja, near Valencia',
      intro: 'Organise a team meal, client gathering or company celebration at Villa Carmen in Catarroja, near Valencia. We combine spaces, cuisine and coordination around the purpose of your event.',
      image: '/images/discovery/banquete-dorado-800.jpg',
      imageSrcSet: '/images/discovery/banquete-dorado-480.webp 480w, /images/discovery/banquete-dorado-800.webp 800w',
      imageFallbackSrcSet: '/images/discovery/banquete-dorado-480.jpg 480w, /images/discovery/banquete-dorado-800.jpg 800w',
      imageSizes: '(max-width: 800px) calc(100vw - 40px), 1280px',
      imageWidth: 800, imageHeight: 600,
      imageAlt: 'Golden banquet table set for a company event at Alquería Villa Carmen',
      links: [{ href: '/contacto', label: 'Directions and enquiries' }, { href: '/menusdegrupos', label: 'Group menus with price per person' }, { href: '/checklist-celebraciones', label: 'Celebration checklist' }],
      sections: [
        { heading: 'A format for every gathering', body: 'Not every event needs the same layout. Tell us whether it is a team meal, presentation, meeting or celebration and we will review how our rooms and gardens could work.' },
        { heading: 'Clear menus and conditions', body: 'Group menu pages show current options, per-person prices, minimums, drinks and supplements. Our team will confirm the final selection, schedule and dietary requirements.' },
        { heading: 'Christmas company lunches and dinners', body: 'Check the Christmas group menu under Group menus and contact us with your date and guest count. Regular opening hours are for lunch; dinners and other times require express confirmation from our team.' },
        { heading: 'What to include in a company enquiry', body: 'Include date, guest count and timing, and say if you need an invoice, a particular layout or presentation equipment. Your proposal should confirm inclusions, supplements, deposit and cancellation. Equipment and special opening hours need confirmation.' },
        { heading: 'A proposal shaped around your programme', body: 'Send your date, timing, guest count, event purpose and technical or layout needs. We can then assess the space and provide a specific proposal; special equipment is always confirmed in advance.' },
      ],
      faq: [
        { question: 'Can we hold a weekday team meal?', answer: 'Ask about your date and timing. Availability depends on the restaurant calendar and events already confirmed.' },
        { question: 'Is presentation equipment available?', answer: 'Tell us what you need. Audiovisual equipment is not automatically included; our team will confirm availability and options for your layout.' },
        { question: 'How do we request a quote?', answer: 'Use Contact with your date, guest count, event type, timing and requirements. You can include the group menu that best fits as a reference.' },
      ],
    },
  },
}

// Communions and christenings are built with the live group menus.
export function celebrationFor(path: string, lang: Lang): EditorialContent | undefined {
  return familyCelebration(path, lang) || celebrationContent[path]?.[lang]
}
