import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Activity, ArrowUpRight, Blocks, FolderKanban, Home, Mail, Menu, UserRound, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { navigation } from '../../models/portfolio'
import type { PortfolioExperience } from '../../controllers/usePortfolioExperience'

type SiteHeaderProps = Pick<PortfolioExperience, 'motionEnabled' | 'setMotionEnabled'>

const iconMap: Record<string, LucideIcon> = {
  Accueil: Home,
  Services: Blocks,
  Projets: FolderKanban,
  'À propos': UserRound,
  Contact: Mail,
}

function SiteIcon({ label }: { label: string }) {
  const Icon = iconMap[label] ?? Blocks
  return <Icon aria-hidden="true" className="size-[1.05rem]" strokeWidth={1.7} />
}

/**
 * Dock flottant de navigation : une barre compacte, inspirée des interfaces
 * créatives, qui reste en bas sans recouvrir les contenus importants.
 */
export default function SiteHeader({ motionEnabled, setMotionEnabled }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setMobileOpen(false), [location.pathname])

  return (
    <header className="site-dock fixed bottom-3 left-1/2 z-[100] -translate-x-1/2 sm:bottom-5">
      <nav className="site-dock__bar" aria-label="Navigation principale">
        <NavLink to="/" end className="site-dock__brand" aria-label="Jéerry Ndombi, accueil" data-cursor="link">
          <span className="site-dock__brand-mark">J</span>
          <span className="site-dock__brand-name">Jéerry<span>.dev</span></span>
        </NavLink>

        <LayoutGroup id="public-navigation">
          <div className="site-dock__links">
            {navigation.map((item) => <NavLink key={item.href} to={item.href} end={item.href === '/'} className={({ isActive }) => `site-dock__item${isActive ? ' is-active' : ''}`} data-cursor="link">
              {({ isActive }) => <>
                <span className="site-dock__icon-shell"><SiteIcon label={item.label} />{isActive && <motion.span layoutId="active-dock-glow" className="site-dock__active-glow" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />}</span>
                <span className="site-dock__label">{item.label}</span>
                <span className="sr-only">{isActive ? 'Page actuelle : ' : ''}{item.label}</span>
              </>}
            </NavLink>)}
          </div>
        </LayoutGroup>

        <div className="site-dock__tools">
          <button type="button" className="site-dock__status" onClick={() => setMotionEnabled(!motionEnabled)} aria-pressed={motionEnabled} aria-label={motionEnabled ? 'Désactiver les animations' : 'Activer les animations'}>
            <Activity aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
            <span className="site-dock__status-dot" data-active={motionEnabled} />
            <span className="site-dock__status-copy"><strong>{motionEnabled ? 'Motion on' : 'Motion off'}</strong><small>CDI / CDD</small></span>
          </button>
          <NavLink to="/contact" className="site-dock__contact" aria-label="Ouvrir la page contact" data-cursor="link"><ArrowUpRight aria-hidden="true" className="size-[1.05rem]" strokeWidth={1.8} /></NavLink>
          <button type="button" className="site-dock__menu" onClick={() => setMobileOpen((open) => !open)} aria-expanded={mobileOpen} aria-controls="mobile-navigation" aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}>{mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}</button>
        </div>
      </nav>

      <AnimatePresence initial={false}>{mobileOpen && <motion.div id="mobile-navigation" className="site-dock__mobile-panel" initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14, scale: 0.96 }} transition={{ duration: 0.2, ease: 'easeOut' }}><p className="site-dock__mobile-kicker">Navigation · Jéerry Ndombi</p><div className="site-dock__mobile-links">{navigation.map((item) => <NavLink key={item.href} to={item.href} end={item.href === '/'} className={({ isActive }) => `site-dock__mobile-link${isActive ? ' is-active' : ''}`}><SiteIcon label={item.label} /><span>{item.label}</span><ArrowUpRight aria-hidden="true" className="ml-auto size-4" strokeWidth={1.7} /></NavLink>)}</div><NavLink to="/contact" className="site-dock__mobile-cta">Démarrer une conversation <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.8} /></NavLink></motion.div>}</AnimatePresence>
    </header>
  )
}
