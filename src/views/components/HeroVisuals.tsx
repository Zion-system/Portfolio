/**
 * Visuels d'accroche « qui racontent quelque chose » pour les pages /projets
 * et /services. Contrairement aux anciennes scènes WebGL abstraites, chaque
 * visuel montre littéralement ce que la page propose :
 *  - ProjectAssemblyVisual : une fenêtre d'application qui se monte brique
 *    par brique (maquette, déploiement) — « un projet qui prend forme ».
 *  - ServicesStackVisual   : la pile réelle de la prestation MERN
 *    (INTERFACE React → API Node/Express → DONNÉES MongoDB/PostgreSQL)
 *    qui se verrouille couche après couche — « des systèmes qui tiennent ».
 * Aucune donnée inventée : les technologies affichées reprennent les tags
 * publiés dans les services 001/002 du site.
 */
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type VisualProps = { reducedMotion: boolean }

const EASE = [0.22, 1, 0.36, 1] as const

function rise(delay: number, reducedMotion: boolean) {
  if (reducedMotion) return { initial: false as const, animate: { opacity: 1, y: 0, x: 0, scale: 1 } }
  return {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: EASE },
  }
}

function slide(delay: number, fromX: number, reducedMotion: boolean) {
  if (reducedMotion) return { initial: false as const, animate: { opacity: 1, x: 0 } }
  return {
    initial: { opacity: 0, x: fromX },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
  }
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3 fill-none stroke-current stroke-[2] stroke-linecap-round stroke-linejoin-round">
      <path d="M2.5 7.5 5.5 10.5 11.5 4" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* /projets — la maquette d'un projet qui se monte                     */
/* ------------------------------------------------------------------ */
export function ProjectAssemblyVisual({ reducedMotion }: VisualProps) {
  const floatLoop = reducedMotion
    ? {}
    : { animate: { y: [0, -10, 0] }, transition: { duration: 6.5, repeat: Infinity, ease: 'easeInOut' as const } }

  return (
    <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
      {/* halo d'ambiance */}
      <div className="absolute right-[8%] top-1/2 size-80 -translate-y-1/2 rounded-full bg-[#00DDB0]/15 blur-3xl" />

      <div className="absolute inset-0 flex items-center justify-center px-4 lg:justify-end lg:px-0 lg:pr-10">
        <motion.div
          className="relative w-[min(430px,100%)] rounded-2xl border border-white/12 bg-[#14151A]/90 shadow-[0_40px_80px_rgba(0,0,0,0.55)] backdrop-blur-md"
          initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
          animate={reducedMotion ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0, scale: 1, ...floatLoop }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.6, ease: EASE }}
        >
          {/* toast « déployé » */}
          <motion.div
            className="absolute -right-3 -top-4 z-10 flex items-center gap-1.5 rounded-full border border-[#00DDB0]/45 bg-[#101116] py-1.5 pl-2 pr-3 shadow-[0_0_24px_rgba(0,221,176,0.35)]"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reducedMotion ? { duration: 0 } : { delay: 1.55, type: 'spring', stiffness: 380, damping: 17 }}
          >
            <span className="grid size-4 place-items-center rounded-full bg-[#00DDB0] text-[#101116]"><CheckIcon /></span>
            <span className="font-mono text-[0.55rem] font-bold uppercase tracking-[0.18em] text-[#00DDB0]">Déployé</span>
          </motion.div>

          {/* barre de titre de la fenêtre */}
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
            {['#FF5F57', '#FEBC2E', '#00DDB0'].map((color, index) => (
              <motion.span
                key={color}
                className="size-2.5 rounded-full"
                style={{ backgroundColor: color }}
                initial={reducedMotion ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={reducedMotion ? { duration: 0 } : { delay: 0.3 + index * 0.08, type: 'spring', stiffness: 420, damping: 15 }}
              />
            ))}
            <motion.div
              className="ml-2 flex-1 truncate rounded-md bg-white/5 px-3 py-1 font-mono text-[0.58rem] text-white/55"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reducedMotion ? 0 : 0.35, duration: 0.4 }}
            >
              jéerry.dev<span className="text-white/25">/projets</span>
            </motion.div>
          </div>

          {/* corps de la maquette */}
          <div className="space-y-3 p-4">
            {/* navigation du mini-site */}
            <motion.div className="flex items-center justify-between" {...rise(0.45, reducedMotion)}>
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-[3px] bg-[#00DDB0]" />
                <span className="h-1.5 w-14 rounded-full bg-white/25" />
              </div>
              <div className="flex items-center gap-2.5">
                {[10, 12, 9].map((width, index) => (
                  <span key={index} className="h-1.5 rounded-full bg-white/15" style={{ width: `${width * 4}px` }} />
                ))}
                <span className="h-4 w-12 rounded-sm border border-[#00DDB0]/60" />
              </div>
            </motion.div>

            {/* bloc hero du mini-site */}
            <motion.p className="font-mono text-[0.5rem] uppercase tracking-[0.22em] text-[#19A88D]" {...slide(0.55, -16, reducedMotion)}>Nouveau projet</motion.p>
            <motion.div className="space-y-1.5" {...rise(0.62, reducedMotion)}>
              <div className="h-4 w-4/5 rounded-sm bg-[#F9F7F3]/90" />
              <div className="h-4 w-3/5 rounded-sm bg-[#F9F7F3]/90" />
            </motion.div>
            <motion.div className="space-y-1.5" {...rise(0.74, reducedMotion)}>
              <div className="h-1.5 w-11/12 rounded-full bg-white/12" />
              <div className="h-1.5 w-2/3 rounded-full bg-white/12" />
            </motion.div>
            <motion.div className="flex items-center gap-2 pt-0.5" {...rise(0.86, reducedMotion)}>
              <span className="rounded-full bg-[#00DDB0] px-3.5 py-1.5 text-[0.55rem] font-black uppercase tracking-[0.14em] text-[#101116]">Voir le projet</span>
              <span className="rounded-full border border-white/20 px-3.5 py-1.5 text-[0.55rem] font-bold uppercase tracking-[0.14em] text-white/70">Le code</span>
            </motion.div>

            {/* zone capture / visuel du projet */}
            <motion.div
              className="relative grid h-24 place-items-center overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-[#00DDB0]/25 via-[#14151A] to-[#01E1AA]/15"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reducedMotion ? { duration: 0 } : { delay: 0.98, duration: 0.5, ease: EASE }}
            >
              <span className="font-mono text-2xl font-black text-[#00DDB0]/80">{'</>'}</span>
              <span className="absolute bottom-1.5 right-2 font-mono text-[0.45rem] uppercase tracking-[0.2em] text-white/40">capture.png</span>
            </motion.div>

            {/* trois cartes de contenu */}
            <div className="grid grid-cols-3 gap-2">
              {[0.18, 0.32, 0.46].map((glow, index) => (
                <motion.div
                  key={index}
                  className="space-y-1.5 rounded-lg border border-white/8 bg-white/[0.03] p-2"
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reducedMotion ? { duration: 0 } : { delay: 1.08 + index * 0.12, duration: 0.45, ease: EASE }}
                >
                  <div className="h-8 rounded-md bg-[#00DDB0]/15" style={{ boxShadow: `inset 0 0 18px rgba(0,221,176,${glow})` }} />
                  <div className="h-1.5 w-4/5 rounded-full bg-white/18" />
                  <div className="h-1.5 w-3/5 rounded-full bg-white/10" />
                </motion.div>
              ))}
            </div>

            {/* ligne de terminal : le projet part en ligne */}
            <motion.div
              className="flex items-center gap-2 rounded-md bg-black/45 px-3 py-1.5 font-mono text-[0.55rem] text-[#F9F7F3]/75"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reducedMotion ? 0 : 1.3, duration: 0.4 }}
            >
              <span className="text-[#00DDB0]">$</span> git push origin main
              <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-[#00DDB0]/80" />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* /services — la pile MERN qui se verrouille couche après couche      */
/* ------------------------------------------------------------------ */
const LAYERS: Array<{ index: string; name: string; tech: string; note: string }> = [
  { index: '01', name: 'INTERFACE', tech: 'React.js', note: 'SPA & composants' },
  { index: '02', name: 'API', tech: 'Node.js · Express', note: 'REST & middlewares' },
  { index: '03', name: 'DONNÉES', tech: 'MongoDB · PostgreSQL', note: 'Schémas & indexation' },
]

function LayerConnector({ reducedMotion }: VisualProps) {
  return (
    <div className="relative mx-auto flex h-6 w-px items-center justify-center bg-white/12" aria-hidden="true">
      {!reducedMotion && (
        <motion.span
          className="absolute size-1.5 rounded-full bg-[#00DDB0] shadow-[0_0_8px_rgba(0,221,176,0.9)]"
          animate={{ y: [-11, 11], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </div>
  )
}

function LayerRow({ layer, order, reducedMotion }: { layer: (typeof LAYERS)[number]; order: number; reducedMotion: boolean }) {
  const fromX = order % 2 === 0 ? -36 : 36
  return (
    <motion.div
      className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3"
      initial={reducedMotion ? false : { opacity: 0, x: fromX }}
      animate={{ opacity: 1, x: 0 }}
      transition={reducedMotion ? { duration: 0 } : { delay: 0.35 + order * 0.28, duration: 0.55, ease: EASE }}
    >
      <span className="font-mono text-[0.55rem] font-bold text-[#19A88D]">{layer.index}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.72rem] font-black uppercase leading-none tracking-[0.18em] text-[#F9F7F3]">{layer.name}</p>
        <p className="mt-1.5 truncate font-mono text-[0.58rem] text-[#00DDB0]">{layer.tech}</p>
        <p className="mt-0.5 truncate text-[0.55rem] uppercase tracking-[0.08em] text-white/40">{layer.note}</p>
      </div>
      <span className="grid size-5 shrink-0 place-items-center rounded-full border border-[#00DDB0]/50 bg-[#00DDB0]/10 text-[#00DDB0]">
        <CheckIcon />
      </span>
    </motion.div>
  )
}

export function ServicesStackVisual({ reducedMotion }: VisualProps) {
  const floatLoop = reducedMotion
    ? {}
    : { animate: { y: [0, -8, 0] }, transition: { duration: 7, repeat: Infinity, ease: 'easeInOut' as const } }

  let wrapper: ReactNode = null
  wrapper = (
    <div className="absolute inset-0 flex items-center justify-center px-4 lg:justify-end lg:px-0 lg:pr-10">
      <motion.div
        className="relative w-[min(430px,100%)] rounded-2xl border border-white/12 bg-[#14151A]/90 p-4 shadow-[0_40px_80px_rgba(0,0,0,0.55)] backdrop-blur-md"
        initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={reducedMotion ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: 0, scale: 1, ...floatLoop }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.6, ease: EASE }}
      >
        {/* en-tête du panneau */}
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
          <p className="font-mono text-[0.55rem] font-bold uppercase tracking-[0.22em] text-white/55">Architecture</p>
          <span className="flex items-center gap-1.5 font-mono text-[0.5rem] uppercase tracking-[0.18em] text-[#00DDB0]">
            <span className={`size-1.5 rounded-full bg-[#00DDB0] ${reducedMotion ? '' : 'animate-pulse'}`} />
            En ligne
          </span>
        </div>

        {/* les trois couches reliées */}
        <LayerRow layer={LAYERS[0]} order={0} reducedMotion={reducedMotion} />
        <LayerConnector reducedMotion={reducedMotion} />
        <LayerRow layer={LAYERS[1]} order={1} reducedMotion={reducedMotion} />
        <LayerConnector reducedMotion={reducedMotion} />
        <LayerRow layer={LAYERS[2]} order={2} reducedMotion={reducedMotion} />

        {/* légende */}
        <motion.p
          className="mt-3 border-t border-white/10 pt-2.5 text-center font-mono text-[0.5rem] uppercase leading-relaxed tracking-[0.16em] text-white/45"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reducedMotion ? 0 : 1.3, duration: 0.5 }}
        >
          De l’idée à la production,<br />une pile qui tient.
        </motion.p>
      </motion.div>
    </div>
  )

  return (
    <div className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block" aria-hidden="true">
      <div className="absolute right-[8%] top-1/2 size-80 -translate-y-1/2 rounded-full bg-[#01E1AA]/12 blur-3xl" />
      {wrapper}
    </div>
  )
}
