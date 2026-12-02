import { AnimatePresence, motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import type { PortfolioExperience } from '../../controllers/usePortfolioExperience'
import PortfolioFooter from '../components/PortfolioFooter'
import SiteHeader from '../components/SiteHeader'

type PublicLayoutProps = { experience: PortfolioExperience }

/** Cadre partagé des pages publiques : navigation et footer sont communs, pas les compositions centrales. */
export default function PublicLayout({ experience }: PublicLayoutProps) {
  const { scrollYProgress, introRef, introProgressRef, cursorRef, cursorDotRef, introVisible, cursorMode, copied, copyEmail, scrollToTop, motionEnabled, setMotionEnabled } = experience
  const location = useLocation()

  return <div data-theme="cupcake" className="min-h-screen overflow-x-clip bg-[#F9F5F2] text-[#0B0F1A] selection:bg-[#01E1AA]/30">
    {introVisible && <div ref={introRef} className="fixed inset-0 z-[120] grid place-items-center bg-[#B9F4E2] px-6 text-[#0B0F1A]" aria-hidden="true"><div className="w-full max-w-2xl"><div className="flex items-end justify-between gap-6"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#29AFA0]">Jéerry Ndombi · portfolio</p><p className="text-[clamp(2.6rem,8vw,7rem)] font-black leading-[0.82] tracking-[-0.1em]">make it<br /><span className="text-[#8B5CF6]">meaningful.</span></p></div><span className="pb-2 text-xs uppercase tracking-[0.18em] text-[#0B0F1A]/55">01 / 01</span></div><div className="mt-16 h-px overflow-hidden bg-[#0B0F1A]/20"><div ref={introProgressRef} className="h-full origin-left scale-x-0 bg-[#01E1AA]" /></div><div className="mt-3 flex justify-between text-[0.62rem] uppercase tracking-[0.15em] text-[#0B0F1A]/55"><span>initialisation de l’idée</span><span>full-stack / 3D / 2026</span></div></div></div>}
    <motion.div className="fixed left-0 top-0 z-[130] h-1 w-full origin-left bg-[#01E1AA]" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    <div ref={cursorRef} className={`pointer-events-none fixed left-0 top-0 z-[140] hidden size-10 items-center justify-center rounded-full border border-[#01E1AA]/60 text-[0.54rem] font-bold uppercase tracking-[0.12em] mix-blend-multiply lg:flex ${cursorMode === 'project' ? 'size-16 bg-[#01E1AA]/20' : cursorMode === 'link' ? 'size-12 bg-[#8B5CF6]/20' : ''}`}><span>{cursorMode === 'project' ? 'view' : cursorMode === 'link' ? 'go' : ''}</span></div><div ref={cursorDotRef} className="pointer-events-none fixed left-0 top-0 z-[141] hidden size-1.5 rounded-full bg-[#0B0F1A] lg:block" />
    <SiteHeader motionEnabled={motionEnabled} setMotionEnabled={setMotionEnabled} />
    <main className="pb-24 sm:pb-28"><AnimatePresence mode="wait" initial={false}><motion.div key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.32, ease: 'easeOut' }}><Outlet /></motion.div></AnimatePresence></main>
    <PortfolioFooter copied={copied} copyEmail={copyEmail} scrollToTop={scrollToTop} />
  </div>
}
