import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'wouter-preact'
import { cdnUrl } from '../../lib/cdn'
import { localized, localizedArray, useI18n } from '../../lib/i18n'
import type { Lang } from '../../lib/i18n'
import { buildPublicMenuHref, isGroupMenuType } from '../../lib/publicMenus'
import {
  normalizeMenuType,
  MENU_TYPE_A_LA_CARTE,
  MENU_TYPE_A_LA_CARTE_GROUP,
  MENU_TYPE_CLOSED_CONVENTIONAL,
  MENU_TYPE_CLOSED_GROUP,
  MENU_TYPE_SPECIAL,
} from '../../lib/menuTypeCodes'
import { fetchMenuHome } from '../../lib/menuApi'
import { prerenderData } from '../../lib/prerenderData'
import { VALENTINE_PATH } from '../../lib/valentineContent'
import { ScrollReveal } from '../../components/ScrollReveal'
import { DiscoveryCard } from '../../components/DiscoveryCard'
import type { HomeMenu, PublicMenuType } from '../../lib/types'

const HERO_VIDEO_URLS: Record<'16:9' | '9:16', string[]> = {
  '16:9': [
    'https://villacarmenmedia.b-cdn.net/videos/herosection/16%3A9/herosection16%3A9_1.mp4?v=20260216-220414',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/16%3A9/herosection16%3A9_2.mp4?v=20260216-220414',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/16%3A9/herosection16%3A9_3.mp4?v=20260216-220414',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/16%3A9/herosection16%3A9_4.mp4?v=20260216-220414',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/16%3A9/herosection16%3A9_5.mp4?v=20260216-220415',
  ],
  '9:16': [
    'https://villacarmenmedia.b-cdn.net/videos/herosection/9%3A16/herosection9%3A16_1.mp4?v=20260216-220515',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/9%3A16/herosection9%3A16_2.mp4?v=20260216-220515',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/9%3A16/herosection9%3A16_3.mp4?v=20260216-220516',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/9%3A16/herosection9%3A16_4.mp4?v=20260216-220516',
    'https://villacarmenmedia.b-cdn.net/videos/herosection/9%3A16/herosection9%3A16_5.mp4?v=20260216-220517',
  ],
}
const HERO_VIDEO_COUNT = HERO_VIDEO_URLS['16:9'].length
const HERO_FADE_MS = 1200
const HERO_PRE_TRANSITION_MS = 700

const HOME_DISCOVERY_CARDS = [
 { href: '/menu/menu-fin-de-semana', label: 'home.discovery.weekend', id: 'home-commercial-weekend', image: 'https://villacarmenmedia.b-cdn.net/1/pictures/menupreviewpictures/42/preview-1787245966196.webp', alt: { es: 'Menú de fin de semana de Alquería Villa Carmen', en: 'Weekend menu at Alqueria Villa Carmen' }, copy: { es: 'Comer el fin de semana en Catarroja, sin mínimo de comensales. Arroces por encargo, mínimo 2 personas.', en: 'Weekend lunch in Catarroja with no minimum party size. Rice orders for at least 2 people.' } },
 // Coordination id: valentine_page_v1
 { href: VALENTINE_PATH, label: 'home.discovery.valentine', id: 'home-commercial-valentine', image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/saloncondesa1.webp', alt: { es: 'Mesa con flores y copas en un salón de Villa Carmen', en: 'Table with flowers and glasses in a Villa Carmen dining room' }, copy: { es: 'Domingo 14 de febrero de 2027, a mediodía. Mira el menú de 2026 como referencia y cómo reservar.', en: 'Sunday 14 February 2027, lunch. See the 2026 menu for reference and how to book.' } },
 { href: '/restaurante-albufera-catarroja', label: 'resource.albufera', id: 'home-commercial-albufera', image: 'https://villacarmenmedia.b-cdn.net/1/pictures/menupreviewpictures/1/preview-1787247695442.webp', alt: { es: 'Arroz de Villa Carmen para una comida en Catarroja', en: 'Villa Carmen rice for lunch in Catarroja' }, copy: { es: 'Combina la visita al Port de Catarroja con una comida de arroces. Estamos en Catarroja, no en el puerto.', en: 'Combine a visit to Catarroja port with a rice lunch. We are in Catarroja, not at the port.' } },
 { href: '/arroces-y-paellas', label: 'home.discovery.rice', id: 'home-commercial-rice', image: 'https://villacarmenmedia.b-cdn.net/1/pictures/menupreviewpictures/1/preview-1787247695442.webp', alt: { es: 'Arroz en paellera preparado en Alquería Villa Carmen', en: 'Rice in a paella pan at Alqueria Villa Carmen' }, copy: { es: 'Conoce nuestros arroces y las condiciones de cada propuesta.', en: 'Explore our rice dishes and the conditions of each menu.' } },
 { href: '#menus', label: 'home.discovery.menus', id: 'home-commercial-menus', image: 'https://villacarmenmedia.b-cdn.net/images/comida/16%3A9/ChatGPT%20Image%2017%20feb%202026%2C%2002_28_19%20%281%29.webp', alt: { es: 'Plato de cocina mediterránea de Alquería Villa Carmen', en: 'A Mediterranean dish at Alqueria Villa Carmen' }, copy: { es: 'Consulta la carta y los menús publicados.', en: 'Browse the published dishes and menus.' } },
 { href: '/menusdegrupos', label: 'home.discovery.groups', id: 'home-commercial-groups', image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp', alt: { es: 'Salón preparado para una comida de grupo en Villa Carmen', en: 'A room prepared for a group meal at Villa Carmen' }, copy: { es: 'Compara propuestas, precios y mínimos para tu grupo.', en: 'Compare menus, prices and minimum party sizes.' } },
 { href: '/eventos', label: 'home.discovery.weddings', id: 'home-commercial-weddings', image: 'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_1.webp', alt: { es: 'Celebración en los espacios de Alquería Villa Carmen', en: 'A celebration at Alqueria Villa Carmen' }, copy: { es: 'Descubre los espacios para una celebración a vuestra medida.', en: 'Discover spaces for a celebration that feels like yours.' } },
 { href: '/bodas', label: 'home.discovery.wedding', id: 'home-commercial-bodas', image: 'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_2.webp', alt: { es: 'Montaje de boda en Alquería Villa Carmen', en: 'A wedding setting at Alqueria Villa Carmen' }, copy: { es: 'Salones, jardines y una propuesta coordinada para vuestro día.', en: 'Rooms, gardens and a coordinated proposal for your day.' } },
 { href: '/comuniones', label: 'home.discovery.communion', id: 'home-commercial-comuniones', image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_4.webp', alt: { es: 'Salón luminoso para una celebración familiar en Villa Carmen', en: 'A light-filled room for a family celebration at Villa Carmen' }, copy: { es: 'Prepara una comida familiar con menú y espacio confirmados.', en: 'Plan a family meal with menu and space confirmed.' } },
 { href: '/bautizos', label: 'home.discovery.baptism', id: 'home-commercial-bautizos', image: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_1.webp', alt: { es: 'Salón con luces y plantas para un bautizo en Villa Carmen', en: 'A room with lights and plants for a christening at Villa Carmen' }, copy: { es: 'Una comida familiar después de la ceremonia, con menú y espacio confirmados.', en: 'A family meal after the ceremony, with menu and space confirmed.' } },
 { href: '/eventos-empresa', label: 'home.discovery.business', id: 'home-commercial-empresa', image: '/images/discovery/banquete-dorado-800.jpg', imageSrcSet: '/images/discovery/banquete-dorado-480.webp 480w, /images/discovery/banquete-dorado-800.webp 800w', imageFallbackSrcSet: '/images/discovery/banquete-dorado-480.jpg 480w, /images/discovery/banquete-dorado-800.jpg 800w', imageSizes: '(max-width: 560px) calc(100vw - 48px), (max-width: 900px) calc((100vw - 62px) / 2), 360px', alt: { es: 'Mesa de banquete preparada para un evento de empresa en Alquería Villa Carmen', en: 'Banquet table set for a corporate event at Alqueria Villa Carmen' }, copy: { es: 'Organiza la comida de tu equipo con una propuesta clara.', en: 'Plan your team meal with a clear proposal.' } },
] as const
const IO_THRESHOLDS = Array.from({ length: 101 }, (_, i) => i / 100)

type MenuCard = {
  key: string
  title: string
  subtitle: string
  href: string
  variant?: 'special'
  image16x9: string
  image9x16: string
  hasMedia: boolean
  sortPriority: number
  // Coordination id: special_menu_completo_v1
  completo: boolean
}

// Coordination id: menu_type_numeric_codes_v1
// Home card order, unchanged from the string era:
// closed conventional -> a la carta -> closed group -> group carta -> special.
// Keyed by the numeric `menu_type` code; anything unknown sorts last (99).
const MENU_TYPE_SORT_PRIORITY: Record<number, number> = {
  [MENU_TYPE_CLOSED_CONVENTIONAL]: 1,
  [MENU_TYPE_A_LA_CARTE]: 2,
  [MENU_TYPE_CLOSED_GROUP]: 3,
  [MENU_TYPE_A_LA_CARTE_GROUP]: 4,
  [MENU_TYPE_SPECIAL]: 5,
}

function getMenuTypeSortPriority(menuType: PublicMenuType | string | number | null | undefined): number {
  return MENU_TYPE_SORT_PRIORITY[normalizeMenuType(menuType)] ?? 99
}

function resolveMenuSubtitle(menu: HomeMenu | null, lang: Lang): string {
  if (!menu) return ''
  return String(localizedArray(menu.menu_subtitle, menu.menu_subtitle_english, lang)[0] || '').trim()
}

function resolveMenuPreviewImage(menu: HomeMenu | null): string {
  if (!menu || menu.show_menu_preview_image !== true) return ''
  return String(menu.menu_preview_image_url || '').trim()
}

function clamp01(value: number) {
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

function mediaSrc(path: string) {
  return /^https?:\/\//i.test(path) ? path : cdnUrl(path)
}

function heroVideoSrc(index: number, ratio: '16:9' | '9:16') {
  const files = HERO_VIDEO_URLS[ratio]
  return files[index % files.length]
}

function ResponsiveImage(props: {
  alt: string
  src16x9: string
  src9x16: string
  class?: string
  onError?: () => void
}) {
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [props.src16x9, props.src9x16])

  const handleError = useCallback(() => {
    setHasError(true)
    props.onError?.()
  }, [props])

  if (hasError) {
    return null
  }

  return (
    <picture>
      <source media="(max-aspect-ratio: 9/16)" srcSet={mediaSrc(props.src9x16)} />
      <img
        src={mediaSrc(props.src16x9)}
        alt={props.alt}
        class={props.class}
        width="1920"
        height="1080"
        fetchPriority="high"
        loading="eager"
        decoding="async"
        onError={handleError}
      />
    </picture>
  )
}

function HeroVideoCycle() {
  const reduced = useReducedMotion()
  const video0Ref = useRef<HTMLVideoElement>(null)
  const video1Ref = useRef<HTMLVideoElement>(null)

  const preTransitionScheduledRef = useRef<Record<0 | 1, boolean>>({ 0: false, 1: false })

  const [activeSlot, setActiveSlot] = useState<0 | 1>(0)
  const [slotIndex, setSlotIndex] = useState<[number, number]>(() => [0, 1])
  const [phase, setPhase] = useState<'idle' | 'loading' | 'fading'>('idle')

  const inactiveSlot: 0 | 1 = activeSlot === 0 ? 1 : 0
  const visibleSlot: 0 | 1 = phase === 'fading' ? inactiveSlot : activeSlot

  const startTransition = useCallback(() => {
    if (phase !== 'idle') return

    const nextIndex = (slotIndex[activeSlot] + 1) % HERO_VIDEO_COUNT

    setSlotIndex((prev) => {
      const next: [number, number] = [prev[0], prev[1]]
      next[inactiveSlot] = nextIndex
      return next
    })

    if (reduced) {
      const prevVideo = activeSlot === 0 ? video0Ref.current : video1Ref.current
      if (prevVideo) {
        prevVideo.pause()
        try {
          prevVideo.currentTime = 0
        } catch {
          // ignore
        }
      }
      setActiveSlot(inactiveSlot)
      return
    }

    setPhase('loading')
  }, [phase, slotIndex, activeSlot, inactiveSlot, reduced])

  useEffect(() => {
    const activeVideo = activeSlot === 0 ? video0Ref.current : video1Ref.current
    if (!activeVideo) return

    preTransitionScheduledRef.current[activeSlot] = false

    const onEnded = () => startTransition()
    const onTimeUpdate = () => {
      if (reduced) return
      if (preTransitionScheduledRef.current[activeSlot]) return

      const duration = activeVideo.duration
      if (!Number.isFinite(duration) || duration <= 0) return

      const threshold = Math.max(0, duration - HERO_PRE_TRANSITION_MS / 1000)
      if (activeVideo.currentTime >= threshold) {
        preTransitionScheduledRef.current[activeSlot] = true
        startTransition()
      }
    }

    activeVideo.addEventListener('ended', onEnded)
    activeVideo.addEventListener('timeupdate', onTimeUpdate)

    return () => {
      activeVideo.removeEventListener('ended', onEnded)
      activeVideo.removeEventListener('timeupdate', onTimeUpdate)
    }
  }, [activeSlot, startTransition, reduced])

  useEffect(() => {
    if (phase !== 'loading') return

    const nextVideo = inactiveSlot === 0 ? video0Ref.current : video1Ref.current
    if (!nextVideo) return

    let cancelled = false
    const onCanPlay = () => {
      if (cancelled) return
      void nextVideo.play().catch(() => {})
      setPhase('fading')
    }

    nextVideo.addEventListener('canplay', onCanPlay, { once: true })
    try {
      nextVideo.currentTime = 0
    } catch {
      // ignore
    }
    nextVideo.load()
    void nextVideo.play().catch(() => {})

    const fallback = window.setTimeout(() => {
      if (cancelled) return
      setPhase('fading')
    }, 1200)

    return () => {
      cancelled = true
      window.clearTimeout(fallback)
      nextVideo.removeEventListener('canplay', onCanPlay)
    }
  }, [phase, inactiveSlot, slotIndex[0], slotIndex[1]])

  useEffect(() => {
    if (phase !== 'fading') return

    const prevSlot = activeSlot
    const nextSlot = inactiveSlot

    const timeout = window.setTimeout(() => {
      const prevVideo = prevSlot === 0 ? video0Ref.current : video1Ref.current
      if (prevVideo) {
        prevVideo.pause()
        try {
          prevVideo.currentTime = 0
        } catch {
          // ignore
        }
      }

      setActiveSlot(nextSlot)
      setPhase('idle')
    }, HERO_FADE_MS)

    return () => window.clearTimeout(timeout)
  }, [phase, activeSlot, inactiveSlot])

  const renderVideo = (slot: 0 | 1) => {
    const index = slotIndex[slot]
    const ref = slot === 0 ? video0Ref : video1Ref
    const isVisible = slot === visibleSlot
    const zIndex = isVisible ? 1 : 0
    const shouldPlay = slot === activeSlot || (slot === inactiveSlot && phase !== 'idle')

    return (
      <video
        key={`slot${slot}-v${index}`}
        ref={ref}
        class={isVisible ? 'heroVideo on' : 'heroVideo off'}
        style={{ zIndex }}
        autoPlay={shouldPlay}
        muted
        playsInline
        preload={shouldPlay ? 'auto' : 'none'}
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden="true"
      >
        <source src={heroVideoSrc(index, '9:16')} type="video/mp4" media="(max-aspect-ratio: 9/16)" />
        <source src={heroVideoSrc(index, '16:9')} type="video/mp4" />
      </video>
    )
  }

  return (
    <div class="heroVideoStack" aria-hidden="true">
      {renderVideo(0)}
      {renderVideo(1)}
    </div>
  )
}

type ShowcaseItem = {
  no: string
  titleKey: string
  bodyKey: string
  img16x9: string
  img9x16: string
}

function StickyShowcase() {
  const { t } = useI18n()

  const items = useMemo<ShowcaseItem[]>(
    () => [
      {
        no: '01',
        titleKey: 'home.showcase.items.1.title',
        bodyKey: 'home.showcase.items.1.body',
        img16x9: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp',
        img9x16: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp',
      },
      {
        no: '02',
        titleKey: 'home.showcase.items.2.title',
        bodyKey: 'home.showcase.items.2.body',
        img16x9: 'https://villacarmenmedia.b-cdn.net/images/comida/16%3A9/ChatGPT%20Image%2017%20feb%202026%2C%2002_28_19%20%281%29.webp',
        img9x16: 'https://villacarmenmedia.b-cdn.net/images/comida/16%3A9/ChatGPT%20Image%2017%20feb%202026%2C%2002_28_19%20%281%29.webp',
      },
      {
        no: '03',
        titleKey: 'home.showcase.items.3.title',
        bodyKey: 'home.showcase.items.3.body',
        img16x9: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_4.webp',
        img9x16: 'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_4.webp',
      },
    ],
    []
  )

  return (
    <section class="vc-projects">
      <div class="container">
        <div class="vc-projects-lead">
          <p class="vc-kicker">{t('home.showcase.kicker')}</p>
          <h2 class="vc-h2">{t('home.showcase.title')}</h2>
          <p class="vc-body">{t('home.showcase.subtitle')}</p>
        </div>

        <div class="vc-projects-list" aria-label={t('home.showcase.title')}>
          {items.map((item, idx) => (
            <article class={idx === 1 ? 'vc-project pine' : 'vc-project'}>
              <div class="vc-project-top">
                <div class="vc-project-no">{item.no}</div>
                <div class="vc-project-main">
                  <h3 class="vc-project-title">{t(item.titleKey)}</h3>
                  <p class="vc-project-body">{t(item.bodyKey)}</p>
                </div>
              </div>

              <div class="vc-project-media" aria-hidden="true">
                <div class="vc-project-frame">
                  <ResponsiveImage
                    alt=""
                    src16x9={item.img16x9}
                    src9x16={item.img9x16}
                    class="vc-project-img"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function BentoShowcase() {
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const firstTileRef = useRef<HTMLDivElement>(null)
  const lastTileRef = useRef<HTMLDivElement>(null)
  const bentoImages = useMemo(
    () => [
      'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_1.webp',
      'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/saloncondesa1.webp',
      'https://villacarmenmedia.b-cdn.net/images/comida/9%3A16/croquetas9_16.webp',
      'https://villacarmenmedia.b-cdn.net/images/salones/9%3A16/ChatGPT%20Image%2020%20ago%202026%2C%2019_38_16.png',
      'https://villacarmenmedia.b-cdn.net/images/fachada/16%3A9/fachada16-9_1.webp',
      'https://villacarmenmedia.b-cdn.net/images/salones/16%3A9/salones16-9_2.webp',
    ],
    []
  )
  const [opacity, setOpacity] = useState(() => (reduced ? 1 : 0))
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const lightboxStartX = useRef(0)

  const openLightboxAt = useCallback((index: number) => {
    setLightboxIndex(index)
    setLightboxOpen(true)
  }, [])

  const handleLightboxPrev = useCallback(() => {
    setLightboxIndex((i) => (i > 0 ? i - 1 : bentoImages.length - 1))
  }, [bentoImages.length])

  const handleLightboxNext = useCallback(() => {
    setLightboxIndex((i) => (i < bentoImages.length - 1 ? i + 1 : 0))
  }, [bentoImages.length])

  const handleDragStart = useCallback((e: MouseEvent | TouchEvent) => {
    if ('touches' in e) {
      lightboxStartX.current = e.touches[0].clientX
      return
    }
    lightboxStartX.current = e.clientX
  }, [])

  const handleDragEnd = useCallback(
    (e: MouseEvent | TouchEvent) => {
      const endX = 'changedTouches' in e ? e.changedTouches[0].clientX : e.clientX
      const diff = endX - lightboxStartX.current
      if (Math.abs(diff) <= 50) return
      if (diff > 0) {
        handleLightboxPrev()
        return
      }
      handleLightboxNext()
    },
    [handleLightboxNext, handleLightboxPrev]
  )

  useEffect(() => {
    if (reduced) {
      setOpacity(1)
      return
    }
    if (typeof window === 'undefined') return
    if (!('IntersectionObserver' in window)) {
      setOpacity(1)
      return
    }

    const first = firstTileRef.current
    const last = lastTileRef.current
    if (!first || !last) return

    const topFactor = { current: 0 }
    const bottomFactor = { current: 1 }
    let raf = 0

    const update = () => {
      if (raf) return
      raf = window.requestAnimationFrame(() => {
        raf = 0
        setOpacity(Math.min(topFactor.current, bottomFactor.current))
      })
    }

    const rootHeight = (entry?: IntersectionObserverEntry) =>
      entry?.rootBounds?.height || window.innerHeight || document.documentElement.clientHeight || 900

    const rectRatio = (rect: DOMRect, rh: number) => {
      const visible = Math.min(rect.bottom, rh) - Math.max(rect.top, 0)
      if (visible <= 0 || rect.height <= 0) return 0
      return clamp01(visible / rect.height)
    }

    const recalc = () => {
      const rh = window.innerHeight || document.documentElement.clientHeight || 900

      const firstRect = first.getBoundingClientRect()
      const firstRatio = rectRatio(firstRect, rh)
      if (firstRatio > 0) {
        // Fade in as soon as the section becomes visible.
        topFactor.current = 1
      } else {
        topFactor.current = firstRect.top >= rh ? 0 : 1
      }

      const lastRect = last.getBoundingClientRect()
      const lastRatio = rectRatio(lastRect, rh)
      if (lastRatio > 0) {
        bottomFactor.current = lastRect.top < 0 ? clamp01(lastRatio) : 1
      } else {
        bottomFactor.current = lastRect.bottom <= 0 ? 0 : 1
      }

      update()
    }

    const onResize = () => recalc()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const rh = rootHeight(entry)

          if (entry.target === first) {
            if (entry.isIntersecting) {
              // Fade in as soon as the section becomes visible.
              topFactor.current = 1
            } else {
              topFactor.current = entry.boundingClientRect.top >= rh ? 0 : 1
            }
          }

          if (entry.target === last) {
            if (entry.isIntersecting) {
              bottomFactor.current =
                entry.boundingClientRect.top < 0 ? clamp01(entry.intersectionRatio) : 1
            } else {
              bottomFactor.current = entry.boundingClientRect.bottom <= 0 ? 0 : 1
            }
          }
        }

        update()
      },
      {
        threshold: IO_THRESHOLDS,
        // Trigger the fade-in well before the section reaches the viewport.
        rootMargin: '0px 0px 45% 0px',
      }
    )

    observer.observe(first)
    observer.observe(last)

    recalc()
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [reduced])

  useEffect(() => {
    if (!lightboxOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handleLightboxPrev()
      else if (e.key === 'ArrowRight') handleLightboxNext()
      else if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleLightboxNext, handleLightboxPrev, lightboxOpen])

  const y = reduced ? 0 : Math.round((1 - opacity) * -14)

  return (
    <motion.section
      class="vc-bento display=hidden"
      style={{ opacity, transform: reduced ? 'none' : `translate3d(0, ${y}px, 0)` }}
      aria-label={t('home.story.title')}
    >
      <div class="container">
        <div class="vc-bentoHead" ref={firstTileRef}>
          <p class="vc-kicker">{t('home.story.kicker')}</p>
          <h2 class="vc-h2">{t('home.story.title')}</h2>
          <p class="vc-body">{t('home.story.body')}</p>
        </div>

        <div class="vc-bentoGrid">
          <div class="vc-bentoTile vc-bentoTile--main">
            <button
              type="button"
              class="vc-bentoTileButton"
              onClick={() => openLightboxAt(0)}
              aria-label={`Abrir imagen 1 de ${bentoImages.length}`}
            >
              <ResponsiveImage
                alt=""
                src16x9={bentoImages[0]}
                src9x16={bentoImages[0]}
                class="vc-bentoImg"
              />
            </button>
          </div>

          <div class="vc-bentoTile vc-bentoTile--tall">
            <button
              type="button"
              class="vc-bentoTileButton"
              onClick={() => openLightboxAt(1)}
              aria-label={`Abrir imagen 2 de ${bentoImages.length}`}
            >
              <img
                src={mediaSrc(bentoImages[1])}
                alt=""
                class="vc-bentoImg"
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>

          <div class="vc-bentoTile vc-bentoTile--square">
            <button
              type="button"
              class="vc-bentoTileButton"
              onClick={() => openLightboxAt(2)}
              aria-label={`Abrir imagen 3 de ${bentoImages.length}`}
            >
              <img
                src={mediaSrc(bentoImages[2])}
                alt=""
                class="vc-bentoImg"
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>

          <div class="vc-bentoTile vc-bentoTile--square">
            <button
              type="button"
              class="vc-bentoTileButton"
              onClick={() => openLightboxAt(3)}
              aria-label={`Abrir imagen 4 de ${bentoImages.length}`}
            >
              <img
                src={mediaSrc(bentoImages[3])}
                alt=""
                class="vc-bentoImg"
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>

          <div class="vc-bentoTile vc-bentoTile--wide">
            <button
              type="button"
              class="vc-bentoTileButton"
              onClick={() => openLightboxAt(4)}
              aria-label={`Abrir imagen 5 de ${bentoImages.length}`}
            >
              <img
                src={mediaSrc(bentoImages[4])}
                alt=""
                class="vc-bentoImg"
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>

          <div class="vc-bentoTile vc-bentoTile--wideAlt" ref={lastTileRef}>
            <button
              type="button"
              class="vc-bentoTileButton"
              onClick={() => openLightboxAt(5)}
              aria-label={`Abrir imagen 6 de ${bentoImages.length}`}
            >
              <img
                src={mediaSrc(bentoImages[5])}
                alt=""
                class="vc-bentoImg"
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div
          class="vc-menuLightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Galería de imágenes"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false)
          }}
        >
          <button
            type="button"
            class="vc-menuLightboxClose"
            aria-label="Cerrar"
            onClick={() => setLightboxOpen(false)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <button
            type="button"
            class="vc-menuLightboxNav vc-menuLightboxPrev"
            aria-label="Imagen anterior"
            onClick={(e) => {
              e.stopPropagation()
              handleLightboxPrev()
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div
            class="vc-menuLightboxContent"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={handleDragStart}
            onMouseUp={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchEnd={handleDragEnd}
          >
            <img
              src={mediaSrc(bentoImages[lightboxIndex])}
              alt={`Imagen ${lightboxIndex + 1} de ${bentoImages.length}`}
              class="vc-menuLightboxImg"
              decoding="async"
            />
          </div>

          <button
            type="button"
            class="vc-menuLightboxNav vc-menuLightboxNext"
            aria-label="Siguiente imagen"
            onClick={(e) => {
              e.stopPropagation()
              handleLightboxNext()
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <div class="vc-menuLightboxCounter">
            {lightboxIndex + 1} / {bentoImages.length}
          </div>
        </div>
      )}
    </motion.section>
  )
}

function EventsSection() {
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const images = useMemo(
    () => [
      'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_1.webp',
      'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_2.webp',
      'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_3.webp',
      'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_4.webp',
      'https://villacarmenmedia.b-cdn.net/images/eventos/bodas/16%3A9/boda16-9_5.webp',
    ],
    []
  )
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (reduced) return
    if (images.length <= 1) return
    const id = window.setInterval(() => setActive((v) => (v + 1) % images.length), 3000)
    return () => window.clearInterval(id)
  }, [images.length, reduced])

  return (
    <motion.section
      class="vc-events"
      id="bodas-y-eventos"
      initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.85, ease: 'easeOut' }}
    >
      <div class="container vc-events-grid">
        <div class="vc-events-media" aria-hidden="true">
          <div class="vc-events-slideshow">
            {images.map((path, idx) => (
              <img
                src={mediaSrc(path)}
                alt=""
                class={idx === active ? 'vc-events-shot on' : 'vc-events-shot'}
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        </div>

        <div class="vc-events-copy">
          <p class="vc-events-kicker">{t('home.events.kicker')}</p>
          <h2 class="vc-events-title">{t('home.events.title')}</h2>
          <p class="vc-events-body">{t('home.events.body')}</p>
          <div class="vc-actions">
            <Link href="/eventos" className="btn">
              {t('home.events.cta.more')}
            </Link>
            <a
              class="btn primary"
              href="https://wa.me/34638857294"
              target="_blank"
              rel="noreferrer"
            >
              Consultar informacion
            </a>
          </div>
        </div>
      </div>
    </motion.section>
  )
}

export function Home() {
  const [homeMenus, setHomeMenus] = useState<HomeMenu[] | null>(() => prerenderData().homeMenus ?? null)
  const { t, lang } = useI18n()
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set())

  useEffect(() => {
    let cancelled = false
    fetchMenuHome()
      .then((menus) => {
        if (!cancelled) setHomeMenus(menus)
      })
      .catch(() => {
        // Googlebot cannot fetch /api/ (robots.txt): keep prerendered data on failure (legal_page_prerender_fallback_v1).
        if (!cancelled) setHomeMenus((prev) => prev ?? null)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleImageError = useCallback((cardKey: string) => {
    setFailedImages((prev) => new Set(prev).add(cardKey))
  }, [])

  const menuCards = useMemo<MenuCard[]>(() => {
    if (!homeMenus || homeMenus.length === 0) return []

    return homeMenus
      .filter((menu) => menu.active)
      .map((menu) => {
        const previewImage = resolveMenuPreviewImage(menu)
        const subtitle = buildPublicMenuHref(menu) === '/menu/menu-fin-de-semana'
          ? (lang === 'es' ? 'Sábado, domingo y festivos. Sin mínimo de comensales; arroces por encargo, mínimo 2 personas.' : 'Saturday, Sunday and holidays. No minimum party size; rice orders for at least 2 people.')
          : resolveMenuSubtitle(menu, lang)
        const isSpecial = normalizeMenuType(menu.menu_type) === MENU_TYPE_SPECIAL
        const isGroupMenu = isGroupMenuType(menu.menu_type)

        let title = localized(menu.menu_title, menu.menu_title_english, lang)
        if (!title) {
          if (isGroupMenu) title = t('menus.card.groups.title')
          else if (isSpecial) title = t('menus.card.valentine.title')
          else title = 'Menu'
        }

        let fallbackSubtitle = ''
        if (isGroupMenu) fallbackSubtitle = t('menus.card.groups.subtitle')
        else if (isSpecial) fallbackSubtitle = t('menus.card.valentine.subtitle')

        const href = buildPublicMenuHref(menu)
        const sortPriority = getMenuTypeSortPriority(menu.menu_type)

        return {
          key: `menu-${menu.id}`,
          title,
          subtitle: subtitle || fallbackSubtitle,
          href,
          variant: isSpecial ? ('special' as const) : undefined,
          image16x9: previewImage,
          image9x16: previewImage,
          hasMedia: Boolean(previewImage),
          sortPriority,
          completo: menu.completo === true,
        }
      })
      .sort((a, b) => a.sortPriority - b.sortPriority)
  }, [homeMenus, lang, t])

  useEffect(() => {
    if (!import.meta.env.DEV || homeMenus === null) return
    const event = menuCards.length === 0 ? 'home_menus_empty' : 'home_menus_section_rendered'
    console.log(`[checkpoint] ${event} menu_count=${menuCards.length}`)
  }, [homeMenus, menuCards.length])

  return (
    <div class="home">
      <section class="brandLnd__head" data-header="keep">
        <HeroVideoCycle />
        <div class="fade" aria-hidden="true" />

        <div class="main">
          <div class="heroWordmark">
            <div class="subTitle">{t('home.hero.tagline')}</div>
            <h1 class="title" data-testid="home-restaurant-heading">
              {t('home.hero.title')}
              {/* seo_heading_hierarchy_v1: separator so the h1 does not read "CarmenRestaurante". */}
              <span class="sr-only">: </span>
              <span class="heroIntent">{t('home.hero.intent')}</span>
            </h1>
          </div>
          <div class="callAction">
            <a href="#menus" class="link link--center">
              {t('nav.menus')}
            </a>
            <Link href="/reservas" className="link link--center reservaBttn">
              {t('nav.reserve')}
            </Link>
          </div>
        </div>

        <a class="go" href="#landing">
          {t('home.hero.scroll')}
        </a>
      </section>

      <section class="vkit__titleSection" id="landing">
        <div class="container">
          <div class="subTitle">{t('home.intro.kicker')}</div>
          <p class="title">{t('home.intro.title')}</p>
          <p class="description">{t('home.intro.description')}</p>
          <p class="description homeLocal" data-testid="home-local-intent">
            {t('home.local.before')}
            <Link href="/arroces-y-paellas" data-testid="home-local-rice-link">{t('home.local.rice')}</Link>
            {t('home.local.middle')}
            <Link href="/restaurante-albufera-catarroja" data-testid="home-local-albufera-link">{t('home.local.albufera')}</Link>
            {t('home.local.after')}
          </p>
        </div>
      </section>

      <nav class="container vc-discovery" aria-label={t('home.discovery.title')} data-testid="home-commercial-navigation">
        <p class="vc-discovery-title">{t('home.discovery.title')}</p>
        <div class="vc-discovery-links">{HOME_DISCOVERY_CARDS.map((card) => <DiscoveryCard key={card.href} href={card.href} title={t(card.label)} description={card.copy[lang]} image={card.image} imageAlt={card.alt[lang]} action={t('home.discovery.explore')} testId={card.id} imageSrcSet={'imageSrcSet' in card ? card.imageSrcSet : undefined} imageFallbackSrcSet={'imageFallbackSrcSet' in card ? card.imageFallbackSrcSet : undefined} imageSizes={'imageSizes' in card ? card.imageSizes : undefined} />)}</div>
        <div class="vc-discovery-actions"><Link href="/contacto" className="btn" data-testid="home-commercial-contact">{t('home.discovery.contact')}</Link><Link href="/reservas" className="btn primary" data-testid="home-commercial-booking">{t('home.discovery.booking')}</Link></div>
      </nav>

      <ScrollReveal
        initialSize={40}
        maxSizePercent={90}
        height="130vh"
        borderRadius="1rem"
      />

      {menuCards.length > 0 ? (
        <section class="vc-menus" id="menus">
          <div class="container">
            <div class="section-head">
              <h2 class="section-title">{t('home.menus.title')}</h2>
              <p class="section-subtitle">{t('home.menus.subtitle')}</p>
            </div>

            <div class="vc-menuCards">
              {menuCards.map((card) => {
                const imageFailed = failedImages.has(card.key)
                const showMedia = card.hasMedia && !imageFailed
                return (
                  <div key={card.key} class={card.variant === 'special' ? 'vc-menuCard special' : 'vc-menuCard'}>
                    {/* Coordination id: special_menu_completo_v1 - diagonal
                        ribbon on the special menu card while COMPLETO. */}
                    {card.variant === 'special' && card.completo ? (
                      <span class="vc-ribbon-completo vc-ribbon-completo--diagonal" data-testid={`home-menu-card-completo-ribbon-${card.key}`}>
                        COMPLETO
                      </span>
                    ) : null}
                    {/* Mount the media block only when there is an image to
                        show: a hidden <img> with an empty src still fetches
                        (mediaSrc('') resolves to the bare CDN root and 404s). */}
                    {showMedia ? (
                      <div class="vc-menuCard-media">
                        <ResponsiveImage
                          alt={card.title}
                          src16x9={card.image16x9}
                          src9x16={card.image9x16}
                          class="vc-menuCard-img"
                          onError={() => handleImageError(card.key)}
                        />
                      </div>
                    ) : null}
                    <div class="vc-menuCard-top">
                      <h3 class="vc-menuCard-title">{card.title}</h3>
                      <p class="vc-menuCard-sub">{card.subtitle}</p>
                    </div>
                    <Link href={card.href} className="vc-menuCard-cta btn">
                      {t('menus.preview.view')}
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      <StickyShowcase />

      <BentoShowcase />

      <EventsSection />

      <section class="vc-cta">
        <div class="container vc-cta-inner">
          <p class="vc-cta-title">{t('home.cta.title')}</p>
          <p class="vc-cta-body">{t('home.cta.body')}</p>
          <Link href="/reservas" className="btn primary">
            {t('nav.reserve')}
          </Link>
        </div>
      </section>
    </div>
  )
}
