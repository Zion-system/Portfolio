import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import gsap from 'gsap'
import { footerContent } from '../models/portfolio'

/**
 * Contrôleur de l'expérience portfolio.
 *
 * La vue ne connaît pas GSAP ni la mécanique du curseur : elle consomme
 * simplement les refs et les états exposés par ce hook. Cette séparation rend
 * les animations remplaçables sans réécrire tout le markup React.
 */
export function usePortfolioExperience() {
  const prefersReducedMotion = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll()
  const heroLift = useTransform(scrollYProgress, [0, 0.36], [0, -48])

  const introRef = useRef<HTMLDivElement>(null)
  const introProgressRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const cursorDotRef = useRef<HTMLDivElement>(null)

  const [introVisible, setIntroVisible] = useState(true)
  const [motionEnabled, setMotionEnabled] = useState(true)
  const [cursorMode, setCursorMode] = useState('idle')
  const [copied, setCopied] = useState(false)

  // Timeline d'ouverture : la page se révèle après la progression de Jéerry.
  useEffect(() => {
    if (prefersReducedMotion) {
      setIntroVisible(false)
      return
    }

    const intro = introRef.current
    const progress = introProgressRef.current
    if (!intro || !progress) return

    const context = gsap.context(() => {
      gsap.timeline({ onComplete: () => setIntroVisible(false) })
        .to(progress, { scaleX: 1, duration: 1.35, ease: 'power3.inOut' })
        .to(intro, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut' })
    }, intro)

    // Sécurité : si le rendu est très lent (faible GPU / économie d’énergie),
    // l’intro se retire quand même pour ne jamais bloquer l’accès au site.
    const fallback = window.setTimeout(() => setIntroVisible(false), 4200)

    return () => {
      context.revert()
      window.clearTimeout(fallback)
    }
  }, [prefersReducedMotion])

  // Curseur desktop : le point suit vite, l'anneau suit avec inertie.
  useEffect(() => {
    const cursor = cursorRef.current
    const dot = cursorDotRef.current
    if (!cursor || !dot || window.matchMedia('(pointer: coarse)').matches) return

    gsap.set([cursor, dot], { xPercent: -50, yPercent: -50, x: -120, y: -120 })
    const cursorX = gsap.quickTo(cursor, 'x', { duration: 0.38, ease: 'power3' })
    const cursorY = gsap.quickTo(cursor, 'y', { duration: 0.38, ease: 'power3' })
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power2' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power2' })

    const moveCursor = (event: PointerEvent) => {
      cursorX(event.clientX)
      cursorY(event.clientY)
      dotX(event.clientX)
      dotY(event.clientY)
    }

    const handleOver = (event: PointerEvent) => {
      const target = (event.target as Element).closest('[data-cursor]')
      setCursorMode(target?.getAttribute('data-cursor') ?? 'idle')
    }

    const handleOut = (event: PointerEvent) => {
      const related = (event.relatedTarget as Element | null)?.closest?.('[data-cursor]')
      if (!related) setCursorMode('idle')
    }

    window.addEventListener('pointermove', moveCursor)
    document.addEventListener('pointerover', handleOver)
    document.addEventListener('pointerout', handleOut)

    return () => {
      window.removeEventListener('pointermove', moveCursor)
      document.removeEventListener('pointerover', handleOver)
      document.removeEventListener('pointerout', handleOut)
    }
  }, [])

  // Action du bouton copier du footer.
  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(footerContent.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }, [])

  // Retour haut de page utilisé par le bouton rond du footer.
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })
  }, [prefersReducedMotion])

  return {
    reducedMotion: prefersReducedMotion || !motionEnabled,
    heroLift: heroLift as MotionValue<number>,
    scrollYProgress,
    introRef,
    introProgressRef,
    cursorRef,
    cursorDotRef,
    introVisible,
    motionEnabled,
    setMotionEnabled,
    cursorMode,
    copied,
    copyEmail,
    scrollToTop,
  }
}

export type PortfolioExperience = ReturnType<typeof usePortfolioExperience>
