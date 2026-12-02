/**
 * Motion Studio — /studio
 * Catalogue interne des motifs d’animation « signature » du site, classés par
 * domaine métier. Page séparée, volontairement ABSENTE de la navigation :
 * c’est l’atelier où l’on conçoit et valide les scènes qui seront branchées
 * progressivement dans l’app (accroches, services, projets). noindex.
 */
import { useEffect, useMemo, useState } from 'react'
import { MOTIF_FAMILIES, domainMotifs, type MotifFamily } from '../components/motifs/motifCatalog'

type StudioPageProps = { reducedMotion: boolean }
type FamilyFilter = 'Tous' | MotifFamily

export default function StudioPage({ reducedMotion }: StudioPageProps) {
  const [filter, setFilter] = useState<FamilyFilter>('Tous')

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Motion Studio — JÉERRY.DEV'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex,nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = previousTitle
      document.head.removeChild(meta)
    }
  }, [])

  const visible = useMemo(
    () => domainMotifs.filter((motif) => filter === 'Tous' || motif.family === filter),
    [filter],
  )

  return (
    <div className="bg-[#F9F7F3] text-[#101116]">
      {/* En-tête de l’atelier */}
      <section className="border-b border-[#101116]/15 py-20 md:py-28">
        <div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] sm:w-[calc(100%-3rem)]">
          <p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#19A88D]">Motion Studio — lab interne</p>
          <h1 className="mt-6 max-w-5xl text-[clamp(2.5rem,8vw,7.5rem)] font-black leading-[0.8] tracking-[-0.09em]">Des motifs<br /><span className="text-[#00DDB0]">qui veulent</span><br />dire quelque chose.</h1>
          <p className="mt-8 max-w-xl text-base leading-7 text-[#41444F]">Chaque domaine métier a sa scène : dashboard SaaS, tap NFC, bracket e-sports, bouclier OWASP… Ici on conçoit et on valide ces animations <strong>avant</strong> de les brancher dans l’app. Aucune ne représente un faux client — ce sont des archétypes.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.58rem] font-bold uppercase tracking-[0.14em] text-[#41444F]/70">
            <span>{domainMotifs.length} motifs</span>
            <span aria-hidden="true">·</span>
            <span>{MOTIF_FAMILIES.length} familles</span>
            <span aria-hidden="true">·</span>
            <span>Hors navigation</span>
            <span aria-hidden="true">·</span>
            <span>noindex</span>
          </div>
        </div>
      </section>

      {/* Filtres par famille */}
      <div className="sticky top-0 z-30 border-b border-[#101116]/10 bg-[#F9F7F3]/90 backdrop-blur-md">
        <div className="mx-auto flex w-[calc(100%-2rem)] max-w-[90rem] gap-x-6 gap-y-2 overflow-x-auto py-3 text-[0.62rem] font-bold uppercase tracking-[0.1em] sm:w-[calc(100%-3rem)]">
          {(['Tous', ...MOTIF_FAMILIES] as FamilyFilter[]).map((family) => (
            <button
              key={family}
              type="button"
              onClick={() => setFilter(family)}
              className={`shrink-0 border-b pb-1 transition-colors ${filter === family ? 'border-[#00DDB0] text-[#00DDB0]' : 'border-transparent text-[#41444F]/60 hover:text-[#101116]'}`}
            >
              {family}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des motifs */}
      <section className="py-14 md:py-20">
        <div className="mx-auto w-[calc(100%-2rem)] max-w-[90rem] sm:w-[calc(100%-3rem)]">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((motif, index) => {
              const Scene = motif.component
              return (
                <article key={motif.id} className="group overflow-hidden rounded-2xl border border-[#101116]/15 bg-white shadow-[0_18px_45px_rgba(16,17,22,0.08)] transition-shadow hover:shadow-[0_24px_60px_rgba(16,17,22,0.14)]">
                  <div className="relative h-40 overflow-hidden bg-[#101116]">
                    <Scene reducedMotion={reducedMotion} />
                    <span className="absolute left-4 top-3 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-white/35">{String(index + 1).padStart(2, '0')} / {motif.family}</span>
                    <span className="absolute right-4 top-3 rounded-full border border-[#00DDB0]/45 bg-[#00DDB0]/10 px-2 py-0.5 font-mono text-[0.5rem] font-bold uppercase tracking-[0.16em] text-[#00DDB0]">Prêt</span>
                  </div>
                  <div className="p-5">
                    <p className="font-mono text-[0.55rem] font-bold uppercase tracking-[0.18em] text-[#19A88D]">{motif.domain}</p>
                    <h2 className="mt-1.5 text-xl font-black leading-none tracking-[-0.03em]">{motif.name}</h2>
                    <p className="mt-3 min-h-[3.5rem] text-sm leading-6 text-[#41444F]">{motif.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {motif.tech.map((tech) => (
                        <span key={tech} className="rounded-full border border-[#101116]/15 px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.08em] text-[#41444F]/80">{tech}</span>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          {visible.length === 0 && (
            <p className="py-16 text-center text-sm text-[#41444F]">Aucun motif dans cette famille pour l’instant.</p>
          )}
          <p className="mt-12 border-t border-[#101116]/10 pt-6 text-center font-mono text-[0.55rem] uppercase leading-relaxed tracking-[0.16em] text-[#41444F]/55">Page interne — hors navigation publique.<br />Les motifs seront branchés progressivement dans l’app.</p>
        </div>
      </section>
    </div>
  )
}
