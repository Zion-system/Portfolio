import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useServices } from '../../models/localContent'

const InteractiveScene = lazy(() => import('../../components/InteractiveScene'))
const serviceVariants = ['stack', 'orbit', 'dashboard', 'gallery'] as const

function ArrowUpRight({ open = false }: { open?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 fill-none stroke-current stroke-[1.5] stroke-linecap-round stroke-linejoin-round transition duration-300 ${open ? 'rotate-45' : ''}`}><path d="M3.5 12.5 12 4m0 0H5.75M12 4v6.25" /></svg>
}

function VisualFallback() {
  return <div className="grid h-full place-items-center bg-[#F9F7F3] text-[0.55rem] font-bold uppercase tracking-[0.12em] text-[#19A88D]">3D</div>
}

/** État vide honnête : la section s’alimente depuis l’espace d’administration. */
function ServicesEmptyState() {
  return (
    <div className="border-t border-[#101116]/20 py-24 text-center md:py-32">
      <p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#00DDB0]">Services</p>
      <p className="mx-auto mt-6 max-w-md text-[clamp(1.35rem,2.4vw,2rem)] font-black leading-[1.05] tracking-[-0.05em]">Les prestations sont en cours de publication.</p>
      <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#41444F]/80">Elles apparaîtront ici dès leur validation. Pour parler d’un besoin, le canal le plus direct reste le contact.</p>
      <Link to="/contact" className="mt-8 inline-flex items-center gap-2 border-b border-[#00DDB0] pb-2 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-[#00DDB0]" data-cursor="link">Parler de ton besoin <ArrowUpRight /></Link>
    </div>
  )
}

/**
 * Services en lignes éditoriales : une ligne fine, un titre dominant, une
 * composition WebGL et un accès aux détails. Les données viennent du pont
 * `models/localContent` (stockage local écrit par l’espace d’administration)
 * — aucune prestation fictive n’est affichée.
 */
export default function ServicesSection() {
  const services = useServices()
  const [openService, setOpenService] = useState<string | null>(null)
  const [activeService, setActiveService] = useState(0)
  const reducedMotion = useReducedMotion() ?? false

  return (
    <section id="services" className="border-b border-[#101116]/15 bg-[#F9F7F3] py-28 text-[#101116] md:py-40" aria-label="Services">
      <div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] sm:w-[calc(100%-3rem)]">
        {services.length === 0 ? <ServicesEmptyState /> : (
        <div className="mt-12 border-t border-[#101116]/20">
          {services.map((service, index) => {
            const isOpen = openService === service.number
            const detailsId = `service-details-${service.number}`
            return <motion.article key={service.number} onPointerEnter={() => setActiveService(index)} onFocusCapture={() => setActiveService(index)} className={`group border-b border-[#101116]/20 py-7 transition-colors md:py-10 ${isOpen ? 'bg-white/35' : 'hover:bg-white/25'}`} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: 0.5, delay: index * 0.05 }}>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-7 lg:grid-cols-[4.5rem_minmax(0,1fr)_15rem_4rem] lg:items-center lg:gap-8"><span className="font-mono text-sm font-bold text-[#00DDB0]">{service.number}</span><div><button type="button" className="max-w-full text-left" onClick={() => setOpenService(isOpen ? null : service.number)} aria-expanded={isOpen} aria-controls={detailsId}><h3 className="max-w-full [overflow-wrap:anywhere] hyphens-auto text-[clamp(1.65rem,3.2vw,3.45rem)] font-black leading-[0.88] tracking-[-0.07em] transition group-hover:text-[#00DDB0]">{service.title}</h3></button>{service.subtitle && <p className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#19A88D]">{service.subtitle}</p>}<p className="mt-4 max-w-2xl text-sm leading-7 text-[#41444F]/80">{service.description}</p><p className="mt-5 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#41444F]/55">{service.tags.join('  /  ')}</p></div><div className="relative h-28 border-l border-[#101116]/15 pl-4 lg:h-36">{activeService === index ? <Suspense fallback={<VisualFallback />}><InteractiveScene variant={serviceVariants[index % serviceVariants.length]} reducedMotion={reducedMotion} /></Suspense> : <div className="grid h-full place-items-center bg-[#F9F7F3]/60 text-[0.55rem] font-bold uppercase tracking-[0.12em] text-[#19A88D]/60">survol / 3D</div>}<span className="absolute bottom-0 left-4 font-mono text-[0.54rem] uppercase tracking-[0.1em] text-[#41444F]/45">interaction / {service.number}</span></div><button type="button" className="flex size-10 items-center justify-center border border-[#101116]/20 text-[#101116] transition hover:border-[#00DDB0] hover:bg-[#00DDB0] hover:text-white" onClick={() => setOpenService(isOpen ? null : service.number)} aria-label={`${isOpen ? 'Fermer' : 'Voir les détails de'} ${service.title}`} aria-expanded={isOpen} aria-controls={detailsId}><ArrowUpRight open={isOpen} /></button></div>
              <AnimatePresence initial={false}>{isOpen && <motion.div id={detailsId} className="mt-8 border-t border-[#101116]/15 pt-8 lg:ml-[4.5rem]" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.35 }}>{service.longDescription && <p className="mb-8 max-w-4xl text-sm leading-7 text-[#41444F]/90">{service.longDescription}</p>}<div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_0.7fr]"><div><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#00DDB0]">Ce qui est compris</p>{service.details.length ? <ul className="mt-5 grid gap-3 sm:grid-cols-2">{service.details.map((detail) => <li key={detail} className="flex gap-3 text-sm leading-6 text-[#41444F]"><span className="mt-2 size-1.5 shrink-0 bg-[#00DDB0]" />{detail}</li>)}</ul> : <p className="mt-5 text-sm leading-7 text-[#41444F]/70">Détail à venir.</p>}</div><div><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#00DDB0]">Livrables possibles</p><p className="mt-5 text-sm leading-7 text-[#41444F]">{service.deliverables.length ? service.deliverables.join('  /  ') : 'À définir ensemble.'}</p>{service.technologies && service.technologies.length > 0 && <div className="mt-8"><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#00DDB0]">Technologies mobilisées</p><ul className="mt-4 space-y-3">{service.technologies.map((tech) => <li key={tech.name} className="text-sm leading-6"><strong className="text-[#101116]">{tech.name}</strong><span className="text-[#41444F]/75"> — {tech.role}</span></li>)}</ul></div>}<Link to="/contact" className="mt-7 inline-flex items-center gap-2 border-b border-[#00DDB0] pb-2 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-[#00DDB0]" data-cursor="link">Parler de ce besoin <ArrowUpRight /></Link></div></div></motion.div>}</AnimatePresence>
            </motion.article>
          })}
        </div>
        )}
      </div>
    </section>
  )
}
