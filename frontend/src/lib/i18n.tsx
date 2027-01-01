import { createContext } from 'preact'
import type { ComponentChildren } from 'preact'
import { useContext, useEffect, useMemo, useState } from 'preact/hooks'

export type Lang = 'es' | 'en'

type Dictionary = Record<string, { es: string; en: string }>

const DICT: Dictionary = {
  'nav.home': { es: 'Inicio', en: 'Home' },
  'nav.weekendMenu': { es: 'Men\u00fa Fin de Semana', en: 'Weekend Menu' },
  'nav.dailyMenu': { es: 'Men\u00fa del D\u00eda', en: 'Daily Menu' },
  'nav.groupMenus': { es: 'Men\u00fas de Grupos', en: 'Group Menus' },
  'nav.desserts': { es: 'Postres', en: 'Desserts' },
  'nav.wines': { es: 'Vinos', en: 'Wines' },
  'nav.coffees': { es: 'Cafés', en: 'Coffees' },
  'nav.beverages': { es: 'Bebidas', en: 'Beverages' },
  'nav.reservations': { es: 'Reservas', en: 'Reservations' },
  'nav.gift': { es: 'Regala', en: 'Gift' },
  'nav.giftCards': { es: 'Regalos', en: 'Gifts' },
  'nav.giftCardsLong': { es: 'Tarjetas regalo', en: 'Gift cards' },
  'nav.contact': { es: 'Contacto', en: 'Contact' },
  'nav.menusSection': { es: 'Men\u00fas', en: 'Menus' },
  'nav.weddingsEvents': { es: 'Eventos y celebraciones', en: 'Events and celebrations' },
  'nav.menus': { es: 'Carta', en: 'Menu' },
  'nav.reserve': { es: 'Reservar', en: 'Reserve' },
  'nav.lang': { es: 'Idioma', en: 'Language' },
  'nav.openMenu': { es: 'Abrir men\u00fa', en: 'Open menu' },
  'nav.closeMenu': { es: 'Cerrar men\u00fa', en: 'Close menu' },
  'nav.menuTitle': { es: 'Men\u00fa', en: 'Menu' },
  'nav.groupFood': { es: 'La carta', en: 'Food & drinks' },
  'nav.groupVisit': { es: 'Vis\u00edtanos', en: 'Visit us' },
  'nav.bookTable': { es: 'Reservar mesa', en: 'Book a table' },

  'common.ok': { es: 'Aceptar', en: 'OK' },
  'editorial.faq': { es: 'Preguntas frecuentes', en: 'Frequently asked questions' },
  'menu.seo.about': { es: 'Sobre este men\u00fa', en: 'About this menu' },
  'cafes.seo.about': { es: 'Sobre nuestros caf\u00e9s', en: 'About our coffee' },
  // Coordination id: cafes_page_ui_v2
  'cafes.eyebrow': { es: 'Sobremesa en la alquer\u00eda', en: 'After the meal at the alqueria' },
  'cafes.lead': { es: 'Caf\u00e9s de autor con notas de frutos secos, fruta y especias para alargar la sobremesa en Catarroja.', en: 'Signature coffees with notes of nuts, fruit and spices to make the most of the table talk in Catarroja.' },
  'cafes.count.one': { es: 'caf\u00e9 en carta', en: 'coffee on the menu' },
  'cafes.count.many': { es: 'caf\u00e9s en carta', en: 'coffees on the menu' },
  'cafes.outro': { es: 'Ped\u00eddselos al equipo de sala al terminar la comida.', en: 'Ask our team for them when you finish your meal.' },
  'resource.albufera': { es: 'Cerca de l\u2019Albufera', en: 'Near l\u2019Albufera' },
  'editorial.cta.title': { es: 'Preparamos tu visita', en: 'Plan your visit' },
  'editorial.cta.proposal': { es: 'Pedir una propuesta', en: 'Request a proposal' },
  'editorial.rice': { es: 'Arroces y paellas', en: 'Rice and paellas' },
  'rice.activeTitle': { es: 'Nuestros arroces', en: 'Our rice dishes' },
  'rice.menusNavigation': { es: 'Menús con arroces', en: 'Menus with rice dishes' },
  'rice.activeIntro': { es: 'Descubre los arroces disponibles en los menús actualmente activos. La selección y los suplementos se actualizan desde el restaurante.', en: 'Explore the rice dishes available on our currently active menus. The selection and supplements are updated directly by the restaurant.' },
  'rice.menu': { es: 'Ver el menú completo', en: 'View the full menu' },
  'rice.minimum': { es: 'Mínimo', en: 'Minimum' },
  'rice.people': { es: 'personas', en: 'people' },
  'rice.perPerson': { es: 'por persona', en: 'per person' },
  'rice.conditions': { es: 'Condiciones publicadas', en: 'Published conditions' },
  'rice.supplement': { es: 'Suplemento', en: 'Supplement' },

  'reservations.people.label': { es: 'Personas', en: 'Guests' },
  'reservations.people.suffix': { es: 'personas', en: 'guests' },
  'reservations.confirm.title': { es: '\u00a1Reserva confirmada!', en: 'Reservation confirmed!' },
  'reservations.confirm.lead': {
    es: 'Reserva completada. Dentro de nada recibir\u00e1s una confirmaci\u00f3n por email y a tu n\u00famero de tel\u00e9fono.',
    en: 'Reservation completed. You will soon receive a confirmation by email and to your phone number.',
  },
  'reservations.confirm.fine': { es: 'Por favor no contestes a estos mensajes.', en: 'Please do not reply to these messages.' },
  'reservations.confirm.elegant': { es: 'Te esperamos pronto.', en: 'We look forward to seeing you soon.' },

  // Coordination id: special_booking_v1
  'reservations.special.summary.title': { es: 'Men\u00fas de fecha festiva', en: 'Festive date menus' },
  'reservations.special.summary.specialDate': { es: 'Fecha festiva', en: 'Festive date' },
  'reservations.special.summary.mainsTBD': { es: 'Principales por decidir', en: 'Mains to be decided' },
  'reservations.special.summary.adelanto': { es: 'Adelanto', en: 'Deposit' },
  'reservations.special.summary.totalAdelanto': { es: 'Total adelanto a pagar', en: 'Total deposit to pay' },
  'reservations.special.terms.prefix': { es: 'Acepto la', en: 'I accept the' },
  'reservations.special.terms.link': { es: 'pol\u00edtica de reservas de fechas festivas', en: 'festive-dates booking policy' },
  'reservations.special.terms.required': { es: 'Debe aceptar la pol\u00edtica de reservas de fechas festivas.', en: 'You must accept the festive-dates booking policy.' },
  'reservations.special.confirm.for': { es: 'Reserva para:', en: 'Reservation for:' },
  'reservations.special.confirm.deposit': { es: 'Adelanto a pagar:', en: 'Deposit to pay:' },
  'reservations.special.specialDateFallback': { es: 'Fecha festiva', en: 'Festive date' },

  'home.hero.kicker': { es: 'Catarroja \u00b7 Valencia', en: 'Catarroja \u00b7 Valencia' },
  'home.hero.title': { es: 'Alquer\u00eda Villa Carmen', en: 'Alqueria Villa Carmen' },
  'home.hero.intent': { es: 'Restaurante de arroces en Catarroja', en: 'Rice restaurant in Catarroja' },
  'home.hero.tagline': { es: 'Tradici\u00f3n y gastronom\u00eda mediterr\u00e1nea', en: 'Mediterranean tradition and gastronomy' },
  'home.hero.scroll': { es: 'Ad\u00e9ntrate en la alquer\u00eda', en: 'Step into the alqueria' },

  'home.intro.kicker': { es: 'Bienvenido', en: 'Welcome' },
  'home.intro.title': { es: 'Una experiencia para ir despacio', en: 'A place to slow down' },
  'home.intro.description': {
    es: 'Restaurante en Catarroja, Valencia, con cocina mediterr\u00e1nea, arroces, men\u00fas y espacios para celebraciones. Ven a comer entre jardines o consulta nuestros men\u00fas para compartir en grupo.',
    en: 'A restaurant in Catarroja, Valencia, serving Mediterranean cuisine, rice dishes and menus, with spaces for celebrations. Dine among the gardens or explore our menus for sharing with a group.',
  },
  // Coordination id: home_local_links_v1 - descriptive internal links (seo-fase-2-revision p.4).
  'home.local.before': { es: '¿Buscas dónde comer en Catarroja? Somos una ', en: 'Looking for lunch in Catarroja? We are a ' },
  'home.local.rice': { es: 'arrocería en Catarroja', en: 'rice restaurant in Catarroja' },
  'home.local.middle': { es: ' con paella valenciana por encargo y arroces secos y melosos, cerca del puerto de Catarroja: un ', en: ' with Valencian paella made to order and dry and creamy rice, near Catarroja port: a ' },
  'home.local.albufera': { es: 'restaurante cerca de la Albufera', en: 'restaurant near l’Albufera' },
  'home.local.after': { es: ' para comer después de un paseo en barca.', en: ' for lunch after a boat trip.' },
  'home.discovery.explore': { es: 'Descubrir', en: 'Explore' },
  'home.discovery.weekend': { es: 'Comer el fin de semana', en: 'Weekend lunch' },
  'home.discovery.valentine': { es: 'Menú San Valentín', en: 'Valentine’s Day menu' },
  'home.discovery.title': { es: 'Elige c\u00f3mo disfrutar de Villa Carmen', en: 'Choose your Villa Carmen experience' },
  'home.discovery.rice': { es: 'Arroces y paellas', en: 'Rice dishes and paellas' },
  'home.discovery.menus': { es: 'Carta y men\u00fas', en: 'Menus and \u00e0 la carte' },
  'home.discovery.groups': { es: 'Comidas para grupos', en: 'Group dining' },
  'home.discovery.weddings': { es: 'Salones y celebraciones', en: 'Venues and celebrations' },
  'home.discovery.wedding': { es: 'Bodas', en: 'Weddings' },
  'home.discovery.communion': { es: 'Comuniones', en: 'Communions' },
  'home.discovery.baptism': { es: 'Bautizos', en: 'Christenings' },
  // Coordination id: birthday_landing_v1
  'home.discovery.birthday': { es: 'Cumpleaños', en: 'Birthdays' },
  'home.discovery.business': { es: 'Eventos de empresa', en: 'Company events' },
  'events.hub.title': { es: 'Una celebración, un espacio para cada momento', en: 'A space for every celebration' },
  'events.hub.body': { es: 'Explora cada tipo de celebración y cuéntanos fecha, número de invitados y qué ambiente buscas. Confirmaremos contigo el salón, montaje y propuesta.', en: 'Explore each celebration and tell us your date, guest count and preferred atmosphere. We will confirm the room, layout and proposal with you.' },
  'events.hub.link': { es: 'Conocer esta celebración', en: 'Explore this celebration' },
  'events.hub.communions': { es: 'Menús y precios para la comida de comunión', en: 'Menus and prices for a communion lunch' },
  'events.hub.baptisms': { es: 'Menús y precios para la comida de bautizo', en: 'Menus and prices for a christening lunch' },
  'home.discovery.contact': { es: 'Contacto y c\u00f3mo llegar', en: 'Contact and directions' },
  'home.discovery.booking': { es: 'Reservar mesa', en: 'Book a table' },

  'home.menus.title': { es: 'Nuestros Men\u00fas', en: 'Our Menus' },
  'home.menus.subtitle': { es: 'Disponibilidad seg\u00fan d\u00eda y temporada.', en: 'Availability varies by day and season.' },
  'home.menus.from': { es: 'Desde', en: 'From' },
  'home.menus.loadingPrice': { es: 'Cargando precio...', en: 'Loading price...' },

  'home.scrollfx.line1': { es: 'Descubrir', en: 'Discover' },
  'home.scrollfx.line2': { es: 'Gastronomia', en: 'Gastronomy' },
  'home.scrollfx.line3': { es: 'Jardines', en: 'Gardens' },
  'home.scrollfx.line4': { es: 'Eventos', en: 'Events' },

  'home.showcase.kicker': { es: 'Especialidades', en: 'Specialties' },
  'home.showcase.title': { es: 'Cocina mediterr\u00e1nea, producto y calma', en: 'Mediterranean cooking, produce, and calm' },
  'home.showcase.subtitle': {
    es: 'Entre las mejores arrocer\u00edas en el editorial \u2018Top 50 Paellas de la Comunidad Valenciana\u2019.',
    en: 'Featured among the best rice restaurants in the editorial \u2018Top 50 Paellas of the Valencian Community\u2019.',
  },
  'home.showcase.items.1.title': { es: 'Cocina que define la casa', en: 'Cooking that defines the house' },
  'home.showcase.items.1.body': {
    es: 'Punto, sabor y tradici\u00f3n. El arroz es nuestro lenguaje: directo, elegante y mediterr\u00e1neo.',
    en: 'Timing, flavor, and tradition. Rice is our language: direct, elegant, and Mediterranean.',
  },
  'home.showcase.items.2.title': { es: 'Entrantes para compartir', en: 'Starters to share' },
  'home.showcase.items.2.body': {
    es: 'Bocados para empezar despacio: textura, cremosidad y ese punto de cocina de casa.',
    en: 'A gentle start: texture, creaminess, and that home-kitchen touch.',
  },
  'home.showcase.items.3.title': { es: 'Salones con magia serena', en: 'Rooms with quiet magic' },
  'home.showcase.items.3.body': {
    es: 'M\u00faltiples salones y rincones para encontrar paz: luz, jard\u00edn y una calma que se contagia.',
    en: 'Multiple rooms and corners to find peace: light, garden, and a calm that spreads.',
  },

  'home.events.kicker': { es: 'Celebraciones', en: 'Celebrations' },
  'home.events.title': { es: 'Un lugar para celebrar', en: 'A place to celebrate' },
  'home.events.body': {
    es: 'Cuidamos cada detalle para que el d\u00eda se sienta natural: salones, jardines y una cocina que acompa\u00f1a.',
    en: 'We care for every detail so the day feels effortless: rooms, gardens, and cuisine that supports it all.',
  },
  'home.events.cta.groups': { es: 'Ver men\u00fas de grupos', en: 'View group menus' },
  'home.events.cta.more': { es: 'Ver m\u00e1s', en: 'View more' },

  'events.hero.kicker': { es: 'Salones y celebraciones', en: 'Venues and celebrations' },
  'events.hero.title': { es: 'Celebraciones con alma mediterr\u00e1nea', en: 'Mediterranean celebrations with soul' },
  'events.hero.body': {
    es: 'Bodas, aniversarios y celebraciones privadas entre salones y jardines, con cocina mediterr\u00e1nea y una puesta en escena elegante.',
    en: 'Weddings, anniversaries, and private celebrations across rooms and gardens with Mediterranean cuisine and an elegant atmosphere.',
  },
  'events.hero.gallery': { es: 'Ver galer\u00eda', en: 'View gallery' },
  'events.hero.alt': { es: 'Boda en jard\u00edn', en: 'Garden wedding' },
  'events.hero.word1': { es: 'Salones', en: 'Venues' },
  'events.hero.word2': { es: 'para', en: 'to' },
  'events.hero.word3': { es: 'celebrar', en: 'celebrate' },
  'events.hero.word4': { es: 'en Catarroja', en: 'in Catarroja' },
  'events.intro.statement': {
    es: 'Cada celebraci\u00f3n merece su propio ritmo: luz, detalles y una atm\u00f3sfera que emociona desde el primer instante.',
    en: 'Every celebration deserves its own rhythm: light, details, and an atmosphere that moves you from the very first moment.',
  },
  'events.portfolio.kicker': { es: 'Colecciones', en: 'Collections' },
  'events.portfolio.title': { es: 'Celebraciones que hemos acogido', en: 'Celebrations we have hosted' },
  'events.portfolio.card1.title': { es: 'Ceremonias en el jard\u00edn', en: 'Garden ceremonies' },
  'events.portfolio.card1.meta': { es: 'Valencia \u00b7 Exterior', en: 'Valencia \u00b7 Outdoor' },
  'events.portfolio.card2.title': { es: 'Caterings especiales', en: 'Special caterings' },
  'events.portfolio.card2.meta': { es: 'Caterings especiales', en: 'Special caterings' },
  'events.portfolio.card3.title': { es: 'Celebraciones \u00fanicas', en: 'Unique celebrations' },
  'events.portfolio.card3.meta': { es: 'Espacios inolvidables', en: 'Unforgettable spaces' },
  'events.ribbon': {
    es: 'FOTOGRAF\u00cdA DE BODAS \u00b7 EVENTOS PRIVADOS \u00b7 CELEBRACIONES \u00b7 MOMENTOS \u00cdNTIMOS',
    en: 'WEDDING PHOTOGRAPHY \u00b7 PRIVATE EVENTS \u00b7 CELEBRATIONS \u00b7 INTIMATE MOMENTS',
  },
  'events.bandline': {
    es: 'DISE\u00d1O CUIDADO \u00b7 DETALLE ARTESANAL \u00b7 COCINA MEDITERR\u00c1NEA \u00b7 ESPACIOS CON LUZ',
    en: 'CAREFUL DESIGN \u00b7 CRAFTED DETAILS \u00b7 MEDITERRANEAN CUISINE \u00b7 LIGHT-FILLED SPACES',
  },
  'events.story.kicker': { es: 'Nuestra propuesta', en: 'Our approach' },
  'events.story.title': { es: 'Un escenario completo para tu d\u00eda', en: 'A complete setting for your day' },
  'events.story.p1': {
    es: 'La experiencia combina jardines, arquitectura y mesas pensadas para vivir la celebraci\u00f3n con ritmo natural.',
    en: 'The experience combines gardens, architecture, and tables designed for a celebration that flows naturally.',
  },
  'events.story.p2': {
    es: 'Nuestro equipo coordina tiempos, atm\u00f3sfera y cocina para que cada momento se sienta elegante y cercano.',
    en: 'Our team coordinates timing, atmosphere, and cuisine so each moment feels elegant and personal.',
  },
  'events.gallery.kicker': { es: 'Galer\u00eda', en: 'Gallery' },
  'events.gallery.title': { es: 'Galer\u00eda de salones y jardines', en: 'Rooms and gardens gallery' },
  'events.gallery.alt': { es: 'Sal\u00f3n o jard\u00edn preparado para una celebraci\u00f3n', en: 'Room or garden set up for a celebration' },
  'events.details.service.title': { es: 'Acompa\u00f1amiento integral', en: 'End-to-end guidance' },
  'events.details.service.body': {
    es: 'Te acompa\u00f1amos desde la primera visita hasta el \u00faltimo brindis para que todo funcione con calma.',
    en: 'We support you from the first visit to the final toast so every part of the day runs smoothly.',
  },
  'events.details.spaces.title': { es: 'Espacios vers\u00e1tiles', en: 'Flexible spaces' },
  'events.details.spaces.body': {
    es: 'Interiores y exteriores adaptables para ceremonia, c\u00f3ctel y banquete con distintos estilos de montaje.',
    en: 'Indoor and outdoor areas adaptable for ceremony, cocktail, and banquet with different setup styles.',
  },
  'events.details.menu.title': { es: 'Cocina a medida', en: 'Tailored cuisine' },
  'events.details.menu.body': {
    es: 'Propuestas de men\u00fa y recetario mediterr\u00e1neo para eventos \u00edntimos o celebraciones de gran formato.',
    en: 'Menu proposals and Mediterranean dishes for intimate events or larger celebrations.',
  },
  'events.cta.kicker': { es: 'Planifica tu fecha', en: 'Plan your date' },
  'events.cta.title': { es: 'Hablemos de tu celebraci\u00f3n', en: 'Let us plan your celebration' },
  'events.cta.body': {
    es: 'Cu\u00e9ntanos la idea y preparamos una propuesta personalizada para vuestro d\u00eda.',
    en: 'Share your idea and we will prepare a tailored proposal for your day.',
  },
  'cookies.text': {
    es: 'Usamos cookies para mejorar tu experiencia',
    en: 'We use cookies to enhance your experience',
  },
  'cookies.accept': { es: 'Aceptar', en: 'Accept all' },
  'cookies.reject': { es: 'Rechazar', en: 'Reject all' },
  'cookies.label': { es: 'Consentimiento de cookies', en: 'Cookie consent' },
  'cookies.more': { es: 'Pol\u00edtica de cookies', en: 'Cookie policy' },
  'cookies.settings': { es: 'Configurar cookies', en: 'Cookie settings' },

  'home.story.kicker': { es: 'La Alquer\u00eda', en: 'The Alqueria' },
  'home.story.title': { es: 'Jardines, salones y huerta', en: 'Gardens, rooms, and orchard' },
  'home.story.body': {
    es: 'Un lugar luminoso para conversar, brindar y compartir. Producto mediterr\u00e1neo, detalles con calma.',
    en: 'A bright place to talk, toast, and share. Mediterranean product, thoughtful details.',
  },
  'home.story.cta.wines': { es: 'Carta de vinos', en: 'Wine list' },
  'home.story.cta.groups': { es: 'Men\u00fas de grupos', en: 'Group menus' },

  'home.panels.food': { es: 'Comida', en: 'Cuisine' },
  'home.panels.rooms': { es: 'Salones', en: 'Rooms' },
  'home.panels.events': { es: 'Eventos', en: 'Events' },
  'home.panels.discover': { es: 'Descubrir', en: 'Discover' },

  'home.cta.title': { es: 'Reserva tu mesa', en: 'Reserve your table' },
  'home.cta.body': {
    es: 'Elige d\u00eda, ven con tiempo, y alarga la sobremesa.',
    en: 'Pick a day, come unhurried, and stay for the after-dinner talk.',
  },

  'menus.card.weekend.title': { es: 'Fin de Semana', en: 'Weekend' },
  'menus.card.weekend.subtitle': { es: 'S\u00e1bados, domingos y festivos', en: 'Saturdays, Sundays and holidays' },
  'menus.card.daily.title': { es: 'Men\u00fa del D\u00eda', en: 'Daily Menu' },
  'menus.card.daily.subtitle': { es: 'Jueves y viernes (no festivos)', en: 'Thu and Fri (non-holidays)' },
  'menus.card.groups.title': { es: 'Celebraciones en Grupo', en: 'Group Celebrations' },
  'menus.card.groups.subtitle': { es: 'Para mesas de m\u00e1s de 8 personas', en: 'For tables of more than 8' },
  'menus.card.valentine.title': { es: 'San Valent\u00edn', en: "Valentine's" },
  'menus.card.valentine.subtitle': { es: 'Men\u00fa especial (temporada)', en: 'Seasonal special menu' },

  'menus.preview.weekend.title': { es: 'Men\u00fa Fin de Semana', en: 'Weekend Menu' },
  'menus.preview.weekend.flavor': { es: 'S\u00e1bados, domingos y festivos', en: 'Weekends and holidays' },
  'menus.preview.daily.title': { es: 'Men\u00fa del D\u00eda', en: 'Daily Menu' },
  'menus.preview.daily.flavor': { es: 'Jueves y viernes', en: 'Thu and Fri' },
  'menus.preview.view': { es: 'Ver men\u00fa', en: 'View menu' },
  'menus.preview.loading': { es: 'Cargando...', en: 'Loading...' },
  'menus.preview.unavailable': { es: 'No disponible', en: 'Unavailable' },
  'menus.preview.starters': { es: 'Entrantes', en: 'Starters' },
  'menu.dishes.heading.daily': { es: 'Platos del menú del día', en: 'Daily menu dishes' },
  'menu.dishes.heading.weekend': { es: 'Platos del menú de fin de semana', en: 'Weekend menu dishes' },
  'menu.dishes.heading.menu': { es: 'Platos del menú', en: 'Menu dishes' },
  'menus.preview.mains': { es: 'Principales', en: 'Mains' },
  'menus.preview.price': { es: 'Precio', en: 'Price' },

  'menu.section.rice': { es: 'Arroces', en: 'Rice dishes' },
  'menu.rice.lead': {
    es: 'O si prefieres, puedes elegir uno de nuestros arroces como principal.',
    en: 'Or, if you prefer, you can choose one of our rice dishes as your main course.',
  },
  'menu.rice.note1': { es: 'Arroces mínimo para 2 personas.', en: 'Rice dishes: minimum for 2 people.' },
  'menu.rice.note2': {
    es: 'Solamente un tipo de arroz en mesa completa para mesas de menos de 9 personas.',
    en: 'Only one type of rice per table for tables of fewer than 9 people.',
  },
  'menu.rice.note3': {
    es: 'En mesas a partir de 9 personas se podrán pedir dos arroces distintos, siendo uno de ellos seco y otro meloso.',
    en: 'For tables of 9 or more, two different rice dishes may be ordered: one dry and one creamy (meloso).',
  },
  'menu.rice.note4': {
    es: 'Si en mesas inferiores de 9 personas desean pedir dos tipos de arroces distintos, siendo uno seco y otro meloso, tendrían un suplemento de 12€ en la cuenta total, por servicio extra.',
    en: 'For tables of fewer than 9 wishing to order two different rice dishes (one dry and one creamy), there is a 12€ supplement on the total bill due to extra service.',
  },
  'menu.price.dessertOrCoffee': { es: 'Postre o café incluido', en: 'Dessert or coffee included' },
  'menu.price.drinkNotIncluded': { es: 'Bebida no incluida', en: 'Drinks not included' },
  'menu.dish.supplement': { es: 'Suplemento', en: 'Supplement' },
  'menu.important.title': { es: 'Información importante', en: 'Important information' },
  'menu.important.minConsumption': {
    es: 'Consumo mínimo: 1 menú por plaza reservada en la mesa, independientemente de la edad de los comensales.',
    en: 'Minimum consumption: 1 menu per reserved seat at the table, regardless of guests’ age.',
  },
  'menu.important.noKidsMenu': { es: 'No hay menú infantil.', en: 'No kids menu.' },
  'menu.takeaway.note': {
    es: 'Envases para llevar: 1€ (Cobro obligatorio por Ley de Residuos 7/2020).',
    en: 'Takeaway containers: 1€ (Mandatory charge under Waste Law 7/2020).',
  },

  'menu.pick.add': { es: 'A\u00f1adir a tu lista', en: 'Add to your list' },
  'menu.pick.open': { es: 'Ver tu lista', en: 'View your list' },
  'menu.pick.title': { es: 'Tu lista', en: 'Your list' },
  'menu.pick.total.aria': { es: 'Total de platos', en: 'Total items' },
  'menu.pick.empty': { es: 'A\u00fan no has a\u00f1adido nada.', en: "You haven't added anything yet." },
  'menu.pick.clear': { es: 'Vaciar', en: 'Clear' },
  'menu.pick.close': { es: 'Cerrar', en: 'Close' },
  'menu.pick.qty.decrease': { es: 'Disminuir', en: 'Decrease' },
  'menu.pick.qty.increase': { es: 'Aumentar', en: 'Increase' },

  'menu.allergens.aria': { es: 'Alérgenos', en: 'Allergens' },
  'menu.allergens.legend.title': { es: 'Leyenda de alérgenos', en: 'Allergen legend' },
  'menu.slider.aria': { es: 'Imágenes de comida', en: 'Food images' },
  'menu.slider.prev': { es: 'Imagen anterior', en: 'Previous image' },
  'menu.slider.next': { es: 'Imagen siguiente', en: 'Next image' },
  'menu.slider.goto': { es: 'Ir a imagen', en: 'Go to image' },
  'menu.slider.dots': { es: 'Selector de imágenes', en: 'Image selector' },
  'menu.image.placeholder': { es: 'Sin imagen disponible', en: 'Image not available' },
  'menu.error': { es: 'No se pudo cargar el contenido.', en: 'Could not load content.' },
  'menu.empty': { es: 'No hay contenido disponible.', en: 'No content available.' },
  'menu.fallback.title': { es: 'Este menú no está disponible', en: 'This menu is not available' },
  'menu.fallback.body': {
    es: 'Ahora mismo no podemos mostrar este contenido. Puedes volver a Inicio para explorar los menús activos.',
    en: 'We cannot show this content right now. You can go back Home and browse available menus.',
  },
  'menu.fallback.groups.title': { es: 'No hay menús de grupos activos', en: 'No active group menus right now' },
  'menu.fallback.groups.body': {
    es: 'En este momento no tenemos menús de grupos publicados. Te invitamos a consultar el resto de nuestra carta.',
    en: 'There are no published group menus at the moment. You can explore the rest of our menu.',
  },
  'menu.fallback.home': { es: 'Volver a Inicio', en: 'Back to Home' },
  // Coordination id: seo_item_routes_v1
  'item.section': { es: 'Sección', en: 'Section' },
  'item.menu': { es: 'Carta', en: 'Menu' },
  'item.wineType': { es: 'Tipo', en: 'Type' },
  'item.winery': { es: 'Bodega', en: 'Winery' },
  'item.appellation': { es: 'Denominación de origen', en: 'Appellation' },
  'item.alcohol': { es: 'Graduación', en: 'Alcohol by volume' },
  'item.vintage': { es: 'Añada', en: 'Vintage' },
  'item.price': { es: 'Precio', en: 'Price' },
  'item.allergens': { es: 'Alérgenos', en: 'Allergens' },
  'item.seeMenu': { es: 'Ver el menú completo', en: 'See the full menu' },
  'item.seeWines': { es: 'Ver la carta de vinos', en: 'See the wine list' },
  'item.book': { es: 'Reservar mesa', en: 'Book a table' },
  'item.notFound': { es: 'Este plato no está disponible', en: 'This dish is not available' },
  // Coordination id: seo_item_persistent_pages_v1 - the page stays: the dish
  // is just out of the current carta (seasonal rotation).
  'item.unavailable.dish': { es: 'Este plato forma parte de nuestro recetario y ahora mismo no está en la carta: la cocina rota los platos según la temporada. Consulta el menú para ver lo que servimos hoy.', en: 'This dish is part of our recipe book and is not on the current menu: the kitchen rotates dishes with the season. Check the menu to see what we are serving today.' },
  'item.unavailable.wine': { es: 'Este vino ahora mismo no está en la carta. Consulta la carta de vinos para ver las referencias actuales.', en: 'This wine is not on the current list. Check the wine list for the current selection.' },
  'item.related.dish': { es: 'Otros platos de nuestra carta', en: 'More dishes from our menu' },
  'item.related.wine': { es: 'Otros vinos de nuestra carta', en: 'More wines from our list' },
  'item.seeTodayMenu': { es: 'Ver la carta de hoy', en: 'See today’s menu' },
  'menu.postres.subtitle': { es: 'Dulces de temporada y clásicos.', en: 'Seasonal sweets and classics.' },
  'menu.wines.subtitle': { es: 'Una selección para acompañar el arroz.', en: 'A selection to pair with rice.' },
  'menu.cafes.subtitle': { es: 'Café, infusiones y chocolates.', en: 'Coffee, teas, and hot chocolate.' },
  'menu.bebidas.subtitle': { es: 'Refrescos, cervezas y cócteles.', en: 'Soft drinks, beers, and cocktails.' },
  'cafe_type.CAFE': { es: 'Café', en: 'Coffee' },
  'cafe_type.INFUSION': { es: 'Infusión', en: 'Tea' },
  'cafe_type.CHOCOLATE': { es: 'Chocolate', en: 'Hot Chocolate' },
  'cafes.error': { es: 'No se pudo cargar la carta de cafés.', en: 'Could not load coffee list.' },
  'cafes.empty': { es: 'No hay cafés disponibles.', en: 'No coffees available.' },
  'bebidas.error': { es: 'No se pudo cargar la carta de bebidas.', en: 'Could not load beverage list.' },
  'bebidas.empty': { es: 'No hay bebidas disponibles.', en: 'No beverages available.' },

  'groupMenus.empty': { es: 'No hay menús de grupos disponibles.', en: 'No group menus available.' },
  'groupMenus.section.starters': { es: 'Entrantes al centro', en: 'Starters to share' },
  'groupMenus.section.dessert': { es: 'Postre', en: 'Dessert' },
  'groupMenus.section.beverages': { es: 'Bebidas', en: 'Drinks' },
  'groupMenus.section.comments': { es: 'Comentarios', en: 'Notes' },
  'groupMenus.coffee.included': { es: 'Café incluido', en: 'Coffee included' },
  'groupMenus.coffee.notIncluded': { es: 'Café no incluido', en: 'Coffee not included' },
  'groupMenus.beverage.pax': { es: 'pax', en: 'pp' },
  'groupMenus.beverage.unlimited': { es: 'Bebida ilimitada', en: 'Unlimited drinks' },
  'groupMenus.beverage.option': { es: 'Opción a bebida ilimitada', en: 'Unlimited drinks option' },
  'groupMenus.beverage.table': { es: '(A mesa completa)', en: '(Whole table)' },
  'groupMenus.beverage.includes1': {
    es: 'Incluye bebidas desde el entrante hasta servir el postre.',
    en: 'Includes drinks from starters until dessert is served.',
  },
  'groupMenus.beverage.includes2': {
    es: '(Incluye agua, refrescos, cerveza de barril y vinos valencianos)',
    en: '(Includes water, soft drinks, draft beer and Valencian wines)',
  },
  'groupMenus.beverage.notIncluded': { es: 'Bebida a parte', en: 'Drinks not included' },

  'wines.type.tinto': { es: 'Tinto', en: 'Red' },
  'wines.type.blanco': { es: 'Blanco', en: 'White' },
  'wines.type.cava': { es: 'Cava', en: 'Sparkling' },
  'wines.heading.tinto': { es: 'Vinos tintos', en: 'Red wines' },
  'wines.heading.blanco': { es: 'Vinos blancos', en: 'White wines' },
  'wines.heading.cava': { es: 'Cavas y espumosos', en: 'Cava and sparkling wines' },
  'wines.error': { es: 'No se pudo cargar la carta de vinos.', en: 'Could not load wine list.' },
  'wines.empty': { es: 'No hay vinos disponibles.', en: 'No wines available.' },

  'resource.riceGuide': { es: 'Guía de arroces', en: 'Rice guide' },
  'resource.downloads': { es: 'Descargas', en: 'Downloads' },
  'resource.celebrationChecklist': { es: 'Checklist de celebraciones', en: 'Celebration checklist' },
  'footer.contact': { es: 'Contacto', en: 'Contact' },
  'footer.social': { es: 'Redes', en: 'Social' },
  'footer.openMaps': { es: 'Abrir en Google Maps', en: 'Open in Google Maps' },
  'footer.explore': { es: 'Explora', en: 'Explore' },
  'footer.exploreMenus': { es: 'Carta · Menús · Vinos', en: 'Menu · Set menus · Wines' },
  'footer.giftCards': { es: 'Tarjetas regalo', en: 'Gift cards' },
  'footer.bookingPolicies': { es: 'Política de reservas', en: 'Booking policy' },
  'footer.legal': { es: 'Aviso legal', en: 'Legal notice' },
  'footer.privacy': { es: 'Protección de datos', en: 'Privacy' },

  'placeholder.subtitle': { es: 'Ruta creada. P\u00e1gina en migraci\u00f3n.', en: 'Route created. Page in migration.' },
  'placeholder.backHome': { es: 'Inicio', en: 'Home' },
  'placeholder.contact': { es: 'Contacto', en: 'Contact' },

  'contact.title': { es: 'Contacto y c\u00f3mo llegar a Villa Carmen', en: 'Contact and directions to Villa Carmen' },
  'contact.subtitle': { es: 'Direcci\u00f3n, horario y c\u00f3mo llegar.', en: 'Address, opening hours and directions.' },
  'contact.address': { es: 'Direcci\u00f3n', en: 'Address' },
  'contact.directions': { es: 'C\u00f3mo llegar', en: 'Get directions' },
  'contact.hours': { es: 'Horario', en: 'Hours' },
}

type I18nState = {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nState | null>(null)

export function I18nProvider(props: { children: ComponentChildren; initialLang?: Lang }) {
  const [lang] = useState<Lang>(() => {
    if (props.initialLang) return props.initialLang
    if (typeof window === 'undefined') return 'es'
    return window.location.pathname === '/en' || window.location.pathname.startsWith('/en/') ? 'en' : 'es'
  })

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<I18nState>(() => {
    const t = (key: string) => {
      const entry = DICT[key]
      if (!entry) return key
      return entry[lang] || entry.es
    }
    const setLang = (next: Lang) => {
      if (next === lang || typeof window === 'undefined') return
      const path = window.location.pathname
      const basePath = path === '/en' ? '/' : path.startsWith('/en/') ? path.slice(3) : path
      const destination = next === 'en' ? `/en${basePath === '/' ? '' : basePath}` : basePath
      window.location.assign(`${destination}${window.location.search}${window.location.hash}`)
    }
    return { lang, setLang, t }
  }, [lang])

  return <I18nContext.Provider value={value}>{props.children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

// localized picks the English value when the active language is English and a
// non-empty translation is available; otherwise it falls back to Spanish.
export function localized(spanish: string, english: string | null | undefined, lang: Lang): string {
  if (lang === 'en') {
    const en = String(english || '').trim()
    if (en) return en
  }
  return spanish
}

// localizedArray returns the English array when the active language is English
// and it has content; otherwise the Spanish array. Missing English entries fall
// back element-wise to the Spanish value.
export function localizedArray(spanish: string[], english: string[] | null | undefined, lang: Lang): string[] {
  if (lang !== 'en' || !Array.isArray(english) || english.length === 0) return spanish
  return spanish.map((es, idx) => {
    const en = String(english[idx] || '').trim()
    return en || es
  })
}
