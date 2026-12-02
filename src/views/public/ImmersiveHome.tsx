import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { LayoutGroup, motion } from 'framer-motion'
import { ArrowUpRight, Blocks, FolderKanban, Home, Mail, UserRound, type LucideIcon } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { NavLink } from 'react-router-dom'
import { navigation } from '../../models/portfolio'

const ImmersiveHomeScene = lazy(() => import('../../components/ImmersiveHomeScene'))
gsap.registerPlugin(ScrollTrigger)

type ImmersiveHomeProps = {
  reducedMotion: boolean
}

const iconMap: Record<string, LucideIcon> = {
  Accueil: Home,
  Services: Blocks,
  Projets: FolderKanban,
  'À propos': UserRound,
  Contact: Mail,
}

const navPositions: Record<string, string> = {
  '/': 'home-spatial-nav__item--home',
  '/services': 'home-spatial-nav__item--services',
  '/projets': 'home-spatial-nav__item--projects',
  '/a-propos': 'home-spatial-nav__item--about',
  '/contact': 'home-spatial-nav__item--contact',
}

function SpatialIcon({ label }: { label: string }) {
  const Icon = iconMap[label] ?? Blocks
  return <span className="home-spatial-nav__icon" aria-hidden="true"><Icon className="size-[1.05rem]" strokeWidth={1.65} /></span>
}

function HomeSpatialNavigation() {
  return <LayoutGroup id="home-spatial-navigation"><nav className="home-spatial-nav" aria-label="Navigation principale autour de la composition">
    <svg className="home-spatial-nav__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <circle className="home-spatial-nav__center" cx="50" cy="50" r="1.1">
        <animate attributeName="r" values="0.85;1.45;0.85" dur="3.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.55;1;0.55" dur="3.4s" repeatCount="indefinite" />
      </circle>
      <line x1="50" y1="50" x2="13" y2="22" />
      <line x1="50" y1="50" x2="31" y2="12" />
      <line x1="50" y1="50" x2="86" y2="27" />
      <line x1="50" y1="50" x2="17" y2="81" />
      <line x1="50" y1="50" x2="87" y2="80" />
      {/* Impulsions de données qui voyagent vers chaque nœud */}
      <g className="home-spatial-nav__pulses">
        <circle r="0.62" fill="#00ddb0"><animateMotion dur="4.6s" begin="0s" repeatCount="indefinite" path="M50 50 L13 22" /><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="4.6s" begin="0s" repeatCount="indefinite" /></circle>
        <circle r="0.62" fill="#00ddb0"><animateMotion dur="5.4s" begin="1.1s" repeatCount="indefinite" path="M50 50 L31 12" /><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="5.4s" begin="1.1s" repeatCount="indefinite" /></circle>
        <circle r="0.62" fill="#f5c84c"><animateMotion dur="4.1s" begin="0.6s" repeatCount="indefinite" path="M50 50 L86 27" /><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="4.1s" begin="0.6s" repeatCount="indefinite" /></circle>
        <circle r="0.62" fill="#00ddb0"><animateMotion dur="5.9s" begin="1.9s" repeatCount="indefinite" path="M50 50 L17 81" /><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="5.9s" begin="1.9s" repeatCount="indefinite" /></circle>
        <circle r="0.62" fill="#f5c84c"><animateMotion dur="4.9s" begin="0.3s" repeatCount="indefinite" path="M50 50 L87 80" /><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="4.9s" begin="0.3s" repeatCount="indefinite" /></circle>
      </g>
    </svg>
    {navigation.map((item) => <NavLink key={item.href} to={item.href} end={item.href === '/'} className={({ isActive }) => `home-spatial-nav__item ${navPositions[item.href]}${isActive ? ' is-active' : ''}${item.href === '/contact' ? ' is-contact' : ''}`} data-cursor="link">
      {({ isActive }) => <><span className="home-spatial-nav__node"><SpatialIcon label={item.label} />{isActive && <motion.span layoutId="spatial-active" className="home-spatial-nav__active-ring" transition={{ type: 'spring', stiffness: 360, damping: 28 }} />}</span><span className="home-spatial-nav__label">{item.label}</span><span className="sr-only">{isActive ? 'Page actuelle : ' : ''}{item.label}</span></>}
    </NavLink>)}
  </nav></LayoutGroup>
}

function SceneFallback() {
  return <div className="home-immersive__scene-fallback" aria-hidden="true"><span /></div>
}

export default function ImmersiveHome({ reducedMotion }: ImmersiveHomeProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const startCopyRef = useRef<HTMLDivElement>(null)
  const revealCopyRef = useRef<HTMLDivElement>(null)
  const metaRef = useRef<HTMLDivElement>(null)
  const scrollProgressRef = useRef(0)

  useLayoutEffect(() => {
    const section = sectionRef.current
    const startCopy = startCopyRef.current
    const revealCopy = revealCopyRef.current
    const meta = metaRef.current
    if (!section || !startCopy || !revealCopy || !meta) return

    scrollProgressRef.current = 0
    if (reducedMotion) {
      // Reduced motion : l’identité reste visible ; le récit lié au scroll est masqué pour éviter la superposition.
      gsap.set(revealCopy, { autoAlpha: 0 })
      gsap.set(startCopy, { autoAlpha: 1, y: 0 })
      return
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          onUpdate: (trigger) => { scrollProgressRef.current = trigger.progress },
        },
      })

      timeline
        .to(meta, { autoAlpha: 0, y: -12, duration: 0.12, ease: 'none' }, 0.02)
        .to(startCopy, { autoAlpha: 0, y: -115, duration: 0.26, ease: 'none' }, 0.08)
        .to(revealCopy, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'none' }, 0.27)
    }, section)

    return () => context.revert()
  }, [reducedMotion])

  return <section ref={sectionRef} className="home-immersive" aria-label="Expérience immersive Jéerry.dev">
    <div className="home-immersive__sticky">
      <div className="home-immersive__atmosphere" aria-hidden="true" />
      <div className="home-immersive__canvas"><Suspense fallback={<SceneFallback />}><ImmersiveHomeScene reducedMotion={reducedMotion} scrollProgressRef={scrollProgressRef} /></Suspense></div>
      <div ref={metaRef} className="home-immersive__meta"><span>JÉRRY.DEV / 2026</span><span>FULL-STACK · GÉNIE LOGICIEL</span></div>
      <div ref={startCopyRef} className="home-immersive__identity">
        <p className="home-immersive__eyebrow">JÉRRY NDOMBI <span>·</span> DÉVELOPPEUR FULL-STACK</p>
        <h1>JÉRRY<span>.DEV</span></h1>
        <p className="home-immersive__role">Développeur Full-Stack · Génie Logiciel</p>
        <p className="home-immersive__statement">Je transforme les idées<br /><strong>en produits numériques.</strong></p>
        <p className="home-immersive__description">Interfaces modernes, applications web et expériences numériques pensées pour le design, la performance et l’expérience utilisateur.</p>
      </div>
      <div ref={revealCopyRef} className="home-immersive__story-copy">
        <p className="home-immersive__story-kicker">02 / DE L’IDÉE AU PRODUIT</p>
        <h2>Une idée<br /><span>prend forme.</span></h2>
        <p>La matière se structure, l’interface apparaît, puis le produit devient utile.</p>
        <NavLink to="/projets" className="home-immersive__story-link" data-cursor="link">Explorer les réalisations <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.8} /></NavLink>
      </div>
      <HomeSpatialNavigation />
      <div className="home-immersive__scroll-cue" aria-hidden="true"><span className="home-immersive__scroll-line" /><span>Faire défiler pour explorer</span></div>
      <div className="home-immersive__coordinates" aria-hidden="true"><span>04°16′S</span><span>15°17′E</span></div>
    </div>
  </section>
}
