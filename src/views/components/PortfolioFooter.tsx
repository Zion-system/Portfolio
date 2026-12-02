import { motion } from 'framer-motion'
import type { PortfolioExperience } from '../../controllers/usePortfolioExperience'
import { footerContent } from '../../models/portfolio'

type FooterProps = Pick<PortfolioExperience, 'scrollToTop'>

const footerIcon = 'size-5 fill-none stroke-current stroke-[1.6] stroke-linecap-round stroke-linejoin-round'

function ArrowUpIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className={footerIcon}><path d="m6 12 6-6 6 6M12 6v13" /></svg> }
function GithubIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className={footerIcon}><path d="M9 19c-4.2 1.4-4.2-2.1-5.9-2.8M14.9 21v-3.2a2.8 2.8 0 0 0-.8-2.2c2.7-.3 5.5-1.3 5.5-5.9a4.7 4.7 0 0 0-1.2-3.3 4.4 4.4 0 0 0-.1-3.3s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.3 3.1 5.3 3.4 5.3 3.4a4.4 4.4 0 0 0-.1 3.3A4.7 4.7 0 0 0 4 9.7c0 4.6 2.8 5.6 5.5 5.9a2.8 2.8 0 0 0-.8 2.2V21" /></svg> }

/** Pied de page : repères locaux, disponibilité, navigation finale et réseaux. */
export default function PortfolioFooter({ scrollToTop }: FooterProps) {
  return <motion.footer initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.75 }} className="border-t border-white/10 bg-[#101116] pb-24 text-[#F9F7F3] sm:pb-28"><div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] sm:w-[calc(100%-3rem)]"><div className="flex flex-wrap justify-between gap-8 border-b border-white/15 py-10 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-white/45"><div><span className="block text-white/35">Localisation</span><span className="mt-2 block text-white/80">{footerContent.location}</span></div><div className="text-right"><span className="block text-white/35">Disponibilité</span><span className="mt-2 block text-[#00DDB0]">CDI · CDD · freelance secondaire</span></div></div><div className="flex flex-wrap items-center justify-between gap-6 py-8"><p className="text-xl font-black tracking-[-0.06em]">JÉERRY<span className="text-[#00DDB0]">.DEV</span></p><div className="flex items-center gap-4"><a href="https://github.com/Zion-System" target="_blank" rel="noreferrer" aria-label="GitHub" className="text-white/60 transition hover:text-[#00DDB0]"><GithubIcon /></a><button type="button" onClick={scrollToTop} aria-label="Retour en haut" className="border-l border-white/20 pl-4 text-white/60 transition hover:text-[#00DDB0]"><ArrowUpIcon /></button></div></div><div className="border-t border-white/15 py-5 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-white/35"><span>{footerContent.copyright}</span></div></div></motion.footer>
}
