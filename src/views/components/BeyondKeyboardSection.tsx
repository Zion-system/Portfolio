import { motion } from 'framer-motion'
import { tools, workMethod } from '../../models/portfolio'

/** Galerie éditoriale : photos, timeline et technologies restent sans cartes répétitives. */
export default function BeyondKeyboardSection() {
  return (
    <section id="beyond" className="border-b border-[#0B0F1A]/15 bg-[#F9F5F2] py-28 text-[#0B0F1A] md:py-40">
      <div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] sm:w-[calc(100%-3rem)]">
        <div className="grid gap-8 border-b border-[#0B0F1A]/20 pb-10 lg:grid-cols-[0.35fr_1fr] lg:items-end">
          <p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">04 / Au-delà du clavier</p>
          <div><h2 className="max-w-5xl text-[clamp(3.8rem,8vw,9rem)] font-black leading-[0.76] tracking-[-0.11em]">Un regard<br /><span className="text-[#01E1AA]">en dehors du code.</span></h2><p className="mt-8 max-w-lg text-base leading-7 text-[#41444F]">Une personnalité, de la curiosité et l’envie d’apprendre avec les autres. Le produit reste humain avant de devenir technique.</p></div>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-12 lg:grid-rows-[24rem_19rem]">
          <motion.figure className="group relative overflow-hidden border-y border-[#0B0F1A]/20 lg:col-span-5 lg:row-span-2" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7 }}><img className="size-full object-cover grayscale-[0.14] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" src="/images/jeerry-portrait-bw.jpg" alt="Portrait en noir et blanc de Jéerry assis dans un fauteuil" /><figcaption className="absolute inset-x-5 bottom-5 flex justify-between font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white"><span>Jéerry / hors écran</span><span>01</span></figcaption></motion.figure>
          <motion.figure className="group relative overflow-hidden border-y border-[#0B0F1A]/20 lg:col-span-7" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7, delay: 0.08 }}><img className="size-full object-cover transition duration-700 group-hover:scale-105" src="/images/jeerry-collaboration.jpeg" alt="Jéerry échange avec une collaboratrice autour d'un projet numérique" /><figcaption className="absolute inset-x-5 bottom-5 flex justify-between font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white"><span>Échanger & apprendre</span><span>02</span></figcaption></motion.figure>
          <motion.figure className="group relative overflow-hidden border-y border-[#0B0F1A]/20 lg:col-span-3" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7, delay: 0.16 }}><img className="size-full object-cover object-[center_30%] grayscale-[0.08] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" src="/images/jeerry-street.jpeg" alt="Portrait de Jéerry dans la rue, vêtu d'une veste en jean" /><figcaption className="absolute inset-x-4 bottom-4 flex justify-between font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white"><span>Quotidien</span><span>03</span></figcaption></motion.figure>
          <motion.figure className="group relative overflow-hidden border-y border-[#0B0F1A]/20 lg:col-span-4" initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7, delay: 0.24 }}><img className="size-full object-cover transition duration-700 group-hover:scale-105" src="/images/jeerry-office.jpeg" alt="Jéerry au bureau, en pleine conversation téléphonique" /><figcaption className="absolute inset-x-4 bottom-4 flex justify-between font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white"><span>Créer avec intention</span><span>04</span></figcaption></motion.figure>
        </div>

        <motion.blockquote className="mt-14 border-y border-[#0B0F1A]/20 py-10 text-[clamp(2rem,4vw,4.5rem)] font-black leading-[0.9] tracking-[-0.08em]" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.7 }}>Toujours en progression. Chaque projet me rend <span className="text-[#01E1AA]">plus précis.</span></motion.blockquote>

        <div className="mt-14 grid gap-10 border-y border-[#0B0F1A]/20 py-10 lg:grid-cols-[0.35fr_1fr]">
          <div><p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">Profil public</p><p className="mt-5 text-2xl font-black leading-[0.95] tracking-[-0.06em]">Développeur Full-Stack orienté interfaces, 3D et produits numériques.</p></div>
          <div className="grid gap-10 md:grid-cols-2">
            <div><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#41444F]/60">Technologies</p><div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm font-bold text-[#0B0F1A]">{tools.map((tool) => <span key={tool}>{tool}</span>)}</div></div>
            <div><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.12em] text-[#41444F]/60">Chronologie de travail</p><div className="mt-4 divide-y divide-[#0B0F1A]/15">{workMethod.map((step) => <div key={step.number} className="flex gap-4 py-3 text-sm"><span className="font-mono text-[#01E1AA]">{step.number}</span><span className="font-bold">{step.title}</span></div>)}</div></div>
          </div>
        </div>
      </div>
    </section>
  )
}
