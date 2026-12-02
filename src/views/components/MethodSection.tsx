import { motion } from 'framer-motion'
import { workMethod, type MethodIcon } from '../../models/portfolio'

const methodIconBase = 'size-5 fill-none stroke-current stroke-[1.65] stroke-linecap-round stroke-linejoin-round'

function MethodIcon({ name }: { name: MethodIcon }) {
  if (name === 'search') return <svg aria-hidden="true" viewBox="0 0 24 24" className={methodIconBase}><circle cx="10.8" cy="10.8" r="6.4" /><path d="m16 16 4 4" /></svg>
  if (name === 'layout') return <svg aria-hidden="true" viewBox="0 0 24 24" className={methodIconBase}><rect x="4" y="4" width="16" height="16" /><path d="M9 4v16M9 9h11" /></svg>
  if (name === 'code') return <svg aria-hidden="true" viewBox="0 0 24 24" className={methodIconBase}><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></svg>
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={methodIconBase}><circle cx="12" cy="12" r="8.5" /><path d="m8 12 2.7 2.7L16.5 9" /></svg>
}

/** Étapes de travail présentées comme une timeline éditoriale, pas comme des cartes. */
export default function MethodSection() {
  return <section id="about" className="border-b border-[#101116]/15 bg-[#F9F7F3] py-28 text-[#101116] md:py-40" aria-labelledby="method-title"><div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] sm:w-[calc(100%-3rem)]"><div className="grid grid-cols-[minmax(0,1fr)] gap-8 border-b border-[#101116]/20 pb-10 lg:grid-cols-[0.35fr_1fr] lg:items-end"><p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#19A88D]">Méthode</p><div><h2 id="method-title" className="max-w-5xl text-[clamp(3.8rem,8vw,9rem)] font-black leading-[0.76] tracking-[-0.11em]">Rendre le<br /><span className="text-[#19A88D]">complexe clair.</span></h2><p className="mt-8 max-w-lg text-base leading-7 text-[#41444F]">Quatre mouvements pour rendre les décisions visibles, construire proprement et préparer la suite.</p></div></div><div className="mt-12 border-t border-[#101116]/20">{workMethod.map((step, index) => <motion.article key={step.number} className={`group grid gap-5 border-b border-[#101116]/20 py-8 transition-colors md:grid-cols-[5rem_3rem_minmax(12rem,0.55fr)_1fr_auto] md:items-center md:gap-8 md:py-10 ${step.featured ? 'bg-white/30' : 'hover:bg-white/20'}`} initial={{ opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, delay: index * 0.06 }}><span className="font-mono text-sm font-bold text-[#19A88D]">{step.number}</span><span className="flex size-10 items-center justify-center border border-[#101116]/20 text-[#19A88D] transition group-hover:bg-[#19A88D] group-hover:text-white"><MethodIcon name={step.icon} /></span><h3 className="text-[clamp(1.8rem,3.4vw,3.6rem)] font-black uppercase leading-[0.84] tracking-[-0.07em]">{step.title}</h3><p className="max-w-xl text-sm leading-7 text-[#41444F]/80">{step.description}</p><span className="font-mono text-[0.58rem] font-bold uppercase tracking-[0.12em] text-[#41444F]/50">{step.featured ? 'liaison' : 'étape'}</span></motion.article>)}</div></div></section>
}
