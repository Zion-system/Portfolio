import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import type { PortfolioExperience } from '../../controllers/usePortfolioExperience'
import { openCv, useCvStatus } from '../../models/cvContent'
import { footerContent, navigation } from '../../models/portfolio'

type ContactFooterProps = Pick<PortfolioExperience, 'scrollToTop'>

function ArrowIcon() { return <svg aria-hidden="true" viewBox="0 0 18 18" className="size-4 fill-none stroke-current stroke-[1.6] stroke-linecap-round stroke-linejoin-round"><path d="M4 14 14 4m0 0H6.5M14 4v7.5" /></svg> }
function ArrowUpIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.6] stroke-linecap-round stroke-linejoin-round"><path d="m6 12 6-6 6 6M12 6v13" /></svg> }
function GithubIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current"><path d="M12 .8a11.3 11.3 0 0 0-3.6 22c.6.1.8-.2.8-.6v-2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.7 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.4 6 18.4 6.4 19.4 6.4c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.9 1.2 3.2 0 4.4-2.8 5.4-5.4 5.7.4.4.8 1.1.8 2.2v3c0 .4.2.7.8.6A11.3 11.3 0 0 0 12 .8Z" /></svg> }
function LinkedinIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current"><path d="M4.98 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM4.6 9.9h.8V21h-.8zM9.9 9.9h.8v1.5c.9-1.5 2.5-1.9 3.9-1.9 3.2 0 4.4 2 4.4 5.3V21h-.8v-4.9c0-1.9 0-4.2-2.7-4.2-2.8 0-3.2 2-3.2 4V21h-2.4z" /></svg> }
function CopyIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.6] stroke-linecap-round stroke-linejoin-round"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg> }
function FileTextIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.6] stroke-linecap-round stroke-linejoin-round"><path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" /><path d="M14 2v5h5M10 13h4M10 17h4" /></svg> }
function CheckIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.8] stroke-linecap-round stroke-linejoin-round"><path d="m5 13 4.5 4.5L19 8" /></svg> }

function ContactBanner() {
  const [copied, setCopied] = useState(false)
  const { cv, defaultAvailable, ready } = useCvStatus()
  const hasCv = Boolean(cv) || (ready && defaultAvailable)
  const copyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(footerContent.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }
  return <section className="border-t border-white/10 bg-[#101116] text-[#F9F7F3]" aria-label="Disponible pour nouveaux défis — parlons-en"><div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] py-16 sm:py-24 lg:py-28"><p className="inline-flex items-center gap-3 font-mono text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#00DDB0]"><span className="size-2 animate-pulse rounded-full bg-[#00DDB0]" />Disponible pour nouveaux défis</p><h2 className="mt-6 text-[clamp(2.4rem,12vw,10rem)] font-black uppercase leading-[0.82] tracking-[-0.07em]">Parlons<span className="text-[#00DDB0]">-</span>en.</h2><p className="mt-5 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[#A6A6A6] sm:text-xs">Let’s build something extraordinary.</p><button type="button" onClick={copyEmail} className="group mt-8 flex max-w-full flex-wrap items-center gap-4 text-left" aria-label={copied ? 'Email copié' : 'Copier l’adresse email'}><span className="relative break-all text-xl font-bold lowercase text-[#F9F7F3] transition group-hover:text-[#00DDB0] sm:break-normal sm:text-3xl">{footerContent.email}<span className="absolute -bottom-1 left-0 h-[2px] w-0 bg-[#00DDB0] transition-all duration-300 group-hover:w-full" /></span><span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/20 transition group-hover:scale-110 group-hover:border-[#00DDB0]">{copied ? <CheckIcon /> : <CopyIcon />}</span></button>
{hasCv && <button type="button" onClick={() => openCv(cv)} className="mt-6 inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.04] px-5 py-2.5 font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-white/75 transition hover:border-[#00DDB0] hover:text-[#00DDB0]"><FileTextIcon />Consulter le CV (PDF)</button>}<div className="mt-12 grid gap-6 border-t border-white/10 pt-8 font-mono text-xs sm:grid-cols-2 lg:grid-cols-4"><div><p className="uppercase tracking-[0.14em] text-[#A6A6A6]">Téléphone direct</p><a href={`tel:${footerContent.phone.replaceAll(' ', '')}`} className="mt-2 block text-sm font-bold text-[#F9F7F3] transition hover:text-[#00DDB0]">{footerContent.phone}</a></div><div><p className="uppercase tracking-[0.14em] text-[#A6A6A6]">Réseau professionnel</p><a href="https://github.com/Zion-System" target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[#00DDB0] transition hover:underline"><GithubIcon />GitHub : Zion-System <ArrowIcon /></a><a href="https://www.linkedin.com/in/j%C3%A9erry-ndombi" target="_blank" rel="noreferrer" aria-label="Profil LinkedIn de Jéerry Ndombi" className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[#F9F7F3]/85 transition hover:text-[#00DDB0]"><LinkedinIcon />LinkedIn : Jéerry Ndombi <ArrowIcon /></a></div><div><p className="uppercase tracking-[0.14em] text-[#A6A6A6]">Localisation</p><p className="mt-2 text-sm font-bold text-[#F9F7F3]">{footerContent.location}</p></div><div><p className="uppercase tracking-[0.14em] text-[#A6A6A6]">Statut actuel</p><p className="mt-2 flex items-center gap-2 text-sm font-bold text-[#00DDB0]"><span className="size-2 animate-pulse rounded-full bg-[#00DDB0]" />{footerContent.status}</p><p className="mt-1 text-[0.68rem] leading-5 text-[#A6A6A6]">L3 Génie Logiciel — ESGAE · À l’écoute de nouvelles opportunités (recruteurs uniquement)</p></div></div></div></section>
}

/**
 * Pied de page global du site : la bannière « Disponible pour nouveaux défis »
 * (modèle CtaFooter du portfolio de référence) puis le sous-pied de page —
 * logo, navigation, réseaux et retour haut de page — repris de la même section
 * de la référence (partie basse), aux informations de Jéerry uniquement.
 * Instagram volontairement absent : aucune URL fournie.
 */
export default function ContactFooter({ scrollToTop }: ContactFooterProps) {
  return <footer className="bg-[#101116] text-[#F9F7F3]"><ContactBanner /><div className="border-t border-white/10 pb-24 sm:pb-28"><div className="mx-auto flex w-[calc(100%-2rem)] max-w-[90rem] flex-col items-center gap-8 py-12 text-center sm:w-[calc(100%-3rem)]"><NavLink to="/" aria-label="Jéerry Ndombi, accueil" className="text-xl font-black tracking-[-0.06em] text-[#F9F7F3] transition hover:text-white">JÉERRY<span className="text-[#00DDB0]">.DEV</span></NavLink><nav aria-label="Pied de page" className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-mono text-[0.62rem] font-bold uppercase tracking-[0.18em] text-white/55">{navigation.map((item) => <NavLink key={item.href} to={item.href} end={item.href === '/'} className={({ isActive }) => `transition hover:text-white ${isActive ? 'text-[#00DDB0]' : ''}`}>{item.label}</NavLink>)}</nav><div className="flex items-center gap-4"><a href="https://github.com/Zion-System" target="_blank" rel="noreferrer" aria-label="GitHub" className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-[#00DDB0] hover:text-[#00DDB0]"><GithubIcon /></a><a href="https://www.linkedin.com/in/j%C3%A9erry-ndombi" target="_blank" rel="noreferrer" aria-label="Profil LinkedIn de Jéerry Ndombi" className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-[#00DDB0] hover:text-[#00DDB0]"><LinkedinIcon /></a><button type="button" onClick={scrollToTop} aria-label="Retour en haut" className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition hover:border-[#00DDB0] hover:text-[#00DDB0]"><ArrowUpIcon /></button></div><p className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-white/30">{footerContent.copyright}</p></div></div></footer>
}
