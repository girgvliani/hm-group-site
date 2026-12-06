// Card fan carousel (HMG-8): a hand of portrait cards. The front card is upright
// and on top, three cards on each side step out along an arc (rotating, shrinking
// and dropping). Arrows, left/right keys or a swipe turn the fan by one card;
// hovering a card lifts it and pushes its neighbours aside. GSAP owns every
// card's transform. Card size and fan height live in index.css (.fan-layout /
// .fan-card). The entrance waits until the fan scrolls into view and is skipped
// for reduced motion; cards outside the visible fan are hidden from keyboard
// and screen readers.

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import gsap from 'gsap'
import { Link } from './LocaleLink'

export interface FanCard {
  to: string
  label: string
  content: ReactNode
}

const MAX_VISIBLE = 7
const HALF = 3

const FAN_POSITIONS = [
  { rot: -21, scale: 0.7756, x: -30, y: 7.3, zIndex: 1 },
  { rot: -14, scale: 0.8498, x: -22, y: 4.0, zIndex: 2 },
  { rot: -7, scale: 0.9346, x: -11, y: 1.3, zIndex: 3 },
  { rot: 0, scale: 1.0, x: 0, y: 0.0, zIndex: 10 },
  { rot: 7, scale: 0.9346, x: 11, y: 1.3, zIndex: 3 },
  { rot: 14, scale: 0.8498, x: 22, y: 4.0, zIndex: 2 },
  { rot: 21, scale: 0.7756, x: 30, y: 7.3, zIndex: 1 },
]

// Horizontal spread scales with the viewport so the outer cards stay on screen.
function widthMultiplier(width: number) {
  return Math.min(1, Math.max(0.22, width / 1560))
}

// Scales vertical offsets when the window is too short for the ideal fan height
// (the same heights as .fan-layout in index.css, capped at 70vh there too).
function heightMultiplier(width: number) {
  let ideal: number
  if (width < 480) ideal = 26 * 16
  else if (width < 640) ideal = 29 * 16
  else if (width < 768) ideal = 32 * 16
  else if (width < 1024) ideal = 38 * 16
  else ideal = 42 * 16
  const available = window.innerHeight * 0.7
  return available >= ideal ? 1 : available / ideal
}

function slotConfig(total: number, slot: number) {
  if (total >= MAX_VISIBLE) return FAN_POSITIONS[slot]
  const center = total >> 1
  const distance = total > 1 ? (slot - center) / center : 0
  const abs = Math.abs(distance)
  return {
    rot: distance * 21,
    scale: 1.0 - 0.2244 * abs * abs,
    x: distance * 30,
    y: abs * abs * 7.3,
    zIndex: 10 - Math.abs(slot - center),
  }
}

function Arrow({ direction, label, onClick }: { direction: 'left' | 'right'; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative z-30 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-paper/20 bg-paper/5 text-paper/70 shadow-[0_4px_20px_rgba(0,0,0,0.4)] backdrop-blur-md transition-colors duration-300 hover:border-paper/45 hover:text-paper focus-visible:border-accent focus-visible:text-paper focus-visible:outline-accent active:opacity-70 md:h-12 md:w-12"
    >
      <svg className="h-4 w-4 md:h-5 md:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points={direction === 'left' ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
      </svg>
    </button>
  )
}

export default function CardFan({
  cards,
  labels,
}: {
  cards: FanCard[]
  labels: { previous: string; next: string; position: (current: number, total: number) => string }
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const isAnimating = useRef(false)
  const hasEntered = useRef(false)
  const directionRef = useRef<'left' | 'right' | null>(null)
  const prevVisible = useRef<Set<number>>(new Set())

  const total = cards.length
  const paginated = total > MAX_VISIBLE
  // Start with the first project in front.
  const [centerIndex, setCenterIndex] = useState(paginated ? 0 : total >> 1)

  const visibleMap = useCallback(
    (center: number) => {
      const map = new Map<number, number>()
      if (!paginated) {
        for (let i = 0; i < total; i++) map.set(i, i)
        return map
      }
      for (let slot = 0; slot < MAX_VISIBLE; slot++) {
        map.set((((center + slot - HALF) % total) + total) % total, slot)
      }
      return map
    },
    [total, paginated],
  )

  const cycle = useCallback(
    (direction: 'left' | 'right') => {
      if (isAnimating.current || !paginated) return
      isAnimating.current = true
      directionRef.current = direction
      setCenterIndex((prev) => (direction === 'right' ? (prev + 1) % total : (prev - 1 + total) % total))
    },
    [total, paginated],
  )

  // Swipe on touch screens; mostly-vertical moves still scroll the page.
  useEffect(() => {
    const container = containerRef.current
    if (!container || !paginated) return
    let startX = 0
    let startY = 0
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
    }
    const onEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX
      const dy = e.changedTouches[0].clientY - startY
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) cycle(dx < 0 ? 'right' : 'left')
    }
    container.addEventListener('touchstart', onStart, { passive: true })
    container.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      container.removeEventListener('touchstart', onStart)
      container.removeEventListener('touchend', onEnd)
    }
  }, [cycle, paginated])

  useEffect(() => {
    const container = containerRef.current
    if (!container || !total) return
    const cardEls = Array.from(container.querySelectorAll<HTMLElement>('.fan-card'))
    if (!cardEls.length) return

    const map = visibleMap(centerIndex)
    const previously = prevVisible.current
    const direction = directionRef.current
    const firstMount = !hasEntered.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wMult = widthMultiplier(window.innerWidth)
    const hMult = heightMultiplier(window.innerWidth)
    const slotCount = paginated ? MAX_VISIBLE : total
    const config = (slot: number) => slotConfig(slotCount, slot)

    if (firstMount) isAnimating.current = true
    let done = 0
    const onCardDone = () => {
      if (++done >= map.size) {
        isAnimating.current = false
        if (firstMount) hasEntered.current = true
      }
    }

    const entrance: (() => void)[] = []

    cardEls.forEach((card, i) => {
      const slot = map.get(i)
      const wasVisible = previously.has(i)
      if (slot !== undefined) {
        const { x, y, rot, scale, zIndex } = config(slot)
        const target = { x: `${x * wMult}rem`, y: `${y * hMult}rem`, rotation: rot, scale, opacity: 1, zIndex }
        if (firstMount) {
          if (reduceMotion) {
            gsap.set(card, target)
            onCardDone()
          } else {
            gsap.set(card, { x: 0, y: `${12 * hMult}rem`, rotation: 0, scale: 0.5, opacity: 0 })
            entrance.push(() =>
              gsap.to(card, { ...target, duration: 1.2, ease: 'elastic.out(1.05,.78)', delay: 0.2 + slot * 0.06, onComplete: onCardDone }),
            )
          }
        } else if (reduceMotion) {
          // No flying or tilting: settle straight into the slot with a short fade.
          gsap.set(card, { ...target, opacity: wasVisible ? 1 : 0 })
          gsap.to(card, { opacity: 1, duration: 0.2, onComplete: onCardDone })
        } else if (!wasVisible) {
          const enterX = direction === 'right' ? 40 : -40
          gsap.set(card, { x: `${enterX}rem`, y: `${y * hMult}rem`, rotation: direction === 'right' ? 30 : -30, scale: 0.5, opacity: 0 })
          gsap.to(card, { ...target, duration: 0.6, ease: 'power2.out', onComplete: onCardDone })
        } else {
          gsap.to(card, { ...target, duration: 0.5, ease: 'power2.out', onComplete: onCardDone })
        }
      } else if (wasVisible) {
        if (reduceMotion) {
          gsap.set(card, { opacity: 0, zIndex: 0 })
        } else {
          const exitX = direction === 'right' ? -40 : 40
          gsap.to(card, { x: `${exitX}rem`, opacity: 0, scale: 0.5, rotation: direction === 'right' ? -30 : 30, duration: 0.4, ease: 'power2.in', zIndex: 0 })
        }
      } else if (firstMount) {
        gsap.set(card, { opacity: 0, scale: 0.3, x: 0, y: 0, zIndex: 0 })
      }
    })

    let observer: IntersectionObserver | null = null
    if (entrance.length) {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return
          observer?.disconnect()
          entrance.forEach((play) => play())
        },
        { threshold: 0.25 },
      )
      observer.observe(container)
    }

    prevVisible.current = new Set(map.keys())

    // Hover: lift the hovered card, push the others away from it.
    const entries: { el: HTMLElement; slot: number }[] = []
    cardEls.forEach((el, i) => {
      const slot = map.get(i)
      if (slot !== undefined) entries.push({ el, slot })
    })
    entries.sort((a, b) => a.slot - b.slot)

    let activeSlot: number | null = null
    let leaveTimer: ReturnType<typeof setTimeout> | null = null
    const centerSlot = entries.length >> 1

    const layout = (hovered: number | null) => {
      const wm = widthMultiplier(window.innerWidth)
      const hm = heightMultiplier(window.innerWidth)
      entries.forEach(({ el, slot }) => {
        const base = config(slot)
        let tx = base.x * wm
        let ty = base.y * hm
        let tr = base.rot
        let ts = base.scale
        let delay = 0
        if (hovered !== null && !reduceMotion) {
          const distance = Math.abs(slot - hovered)
          delay = distance * 0.02
          if (slot === hovered) {
            ty -= 2.5 * hm
            ts *= 1.08
          } else {
            const normalized = centerSlot > 0 ? (slot - centerSlot) / centerSlot : 0
            const push = 8 * (1 - Math.abs(normalized)) * (1 + 0.2 * Math.max(0, 3 - distance))
            if (slot < hovered) {
              tx -= push * wm
              tr -= 3 / (distance + 1)
            } else {
              tx += push * wm
              tr += 3 / (distance + 1)
            }
            if (slot === entries.length - 1 && hovered < centerSlot) ty -= 1 * hm
            if (slot === 0 && hovered > centerSlot) ty -= 1 * hm
          }
        } else {
          delay = Math.abs(slot - centerSlot) * 0.02
        }
        gsap.to(el, {
          x: `${tx}rem`,
          y: `${ty}rem`,
          rotation: tr,
          scale: ts,
          duration: reduceMotion ? 0 : 0.5,
          delay: reduceMotion ? 0 : delay,
          ease: 'elastic.out(1,.75)',
          overwrite: 'auto',
        })
        gsap.set(el, { zIndex: base.zIndex })
      })
    }

    const handlers = entries.map(({ el, slot }) => {
      const handler = () => {
        if (isAnimating.current) return
        if (leaveTimer) {
          clearTimeout(leaveTimer)
          leaveTimer = null
        }
        if (activeSlot !== slot) {
          activeSlot = slot
          layout(slot)
        }
      }
      el.addEventListener('mouseenter', handler)
      return { el, handler }
    })

    const onLeave = () => {
      if (isAnimating.current) return
      if (leaveTimer) clearTimeout(leaveTimer)
      leaveTimer = setTimeout(() => {
        activeSlot = null
        layout(null)
      }, 50)
    }
    container.addEventListener('mouseleave', onLeave)
    const onResize = () => {
      if (!isAnimating.current) layout(activeSlot)
    }
    window.addEventListener('resize', onResize)

    return () => {
      observer?.disconnect()
      handlers.forEach(({ el, handler }) => el.removeEventListener('mouseenter', handler))
      container.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('resize', onResize)
      if (leaveTimer) clearTimeout(leaveTimer)
    }
  }, [centerIndex, total, visibleMap, paginated])

  if (!total) return null

  const visibleNow = visibleMap(centerIndex)
  const frontIndex = paginated ? centerIndex : total >> 1

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      cycle('right')
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      cycle('left')
    }
  }

  return (
    <div className="relative z-20 flex w-full flex-col items-center px-4 py-4 md:px-8 lg:py-8" onKeyDown={onKeyDown}>
      <div className="flex w-full max-w-[90rem] items-center justify-center">
        <div ref={containerRef} className="fan-layout relative flex w-full max-w-[80rem] items-center justify-center">
          {cards.map((card, index) => {
            const hidden = !visibleNow.has(index)
            return (
              <Link
                key={card.to}
                to={card.to}
                aria-label={card.label}
                aria-hidden={hidden || undefined}
                tabIndex={hidden ? -1 : undefined}
                data-front={index === frontIndex || undefined}
                className="fan-card block text-paper focus-visible:outline-accent"
              >
                {card.content}
              </Link>
            )
          })}
        </div>
      </div>

      {paginated ? (
        <div className="z-30 mt-4 flex items-center justify-center gap-4 md:mt-6">
          <Arrow direction="left" label={labels.previous} onClick={() => cycle('left')} />
          <div className="flex items-center gap-2" aria-hidden="true">
            {cards.map((card, i) => (
              <span
                key={card.to}
                className={`h-2 w-2 rounded-full transition-all duration-300 ${i === frontIndex ? 'scale-[1.3] bg-accent' : 'bg-paper/20'}`}
              />
            ))}
          </div>
          <Arrow direction="right" label={labels.next} onClick={() => cycle('right')} />
          <p className="sr-only" aria-live="polite">
            {labels.position(frontIndex + 1, total)}
          </p>
        </div>
      ) : null}
    </div>
  )
}
