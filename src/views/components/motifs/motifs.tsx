/**
 * Motifs « signature » par domaine — micro-scènes SVG animées (Framer Motion).
 * Chaque motif raconte son domaine en une boucle de 2 à 4 s : dashboard SaaS,
 * bracket e-sports, bouclier OWASP… Aucune donnée réelle n'est mise en scène :
 * ce sont des archétypes visuels, pensés pour être branchés dans l'app
 * (services, fiches projets, accroches) — jamais comme faux cas client.
 * Toutes les scènes respectent `reducedMotion` (image fixe, fin d'état).
 */
import { motion } from 'framer-motion'

export type MotifProps = { reducedMotion: boolean }

const MINT = '#00DDB0'
const TEAL = '#19A88D'
const GOLD = '#F5C84C'
const PAPER = '#F9F7F3'

const loop = (duration: number, delay = 0, repeatDelay = 0) => ({
  duration,
  delay,
  repeat: Infinity,
  repeatDelay,
  ease: 'easeInOut' as const,
})

/* ------------------------------------------------ Produit & Web */

export function SaasMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <path d="M18 96 H186 M18 96 V14" stroke={PAPER} strokeOpacity="0.18" strokeWidth="1.4" />
      <motion.path
        d="M26 84 C 52 78, 62 60, 84 64 S 124 44, 142 38 S 172 24, 182 20"
        fill="none" stroke={MINT} strokeWidth="2.4" strokeLinecap="round"
        initial={false}
        animate={reducedMotion ? { pathLength: 1 } : { pathLength: [0, 1] }}
        transition={reducedMotion ? { duration: 0 } : loop(2.6)}
      />
      {[46, 88, 130, 168].map((x, i) => (
        <motion.circle
          key={i} cx={x} cy={[78, 64, 44, 24][i]} r="2.6" fill={i === 3 ? GOLD : MINT}
          animate={reducedMotion ? {} : { opacity: [0.35, 1, 0.35] }}
          transition={loop(2.2, i * 0.3)}
        />
      ))}
      <rect x="26" y="100" width="60" height="4" rx="2" fill={MINT} fillOpacity="0.5" />
    </svg>
  )
}

export function PortfolioMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <motion.g
        style={{ originX: '100px', originY: '60px' }}
        animate={reducedMotion ? {} : { rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      >
        {[[100, 12], [168, 46], [148, 102], [52, 102], [32, 46]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill={i % 2 ? TEAL : MINT} />
        ))}
        <ellipse cx="100" cy="60" rx="72" ry="44" fill="none" stroke={MINT} strokeOpacity="0.28" strokeDasharray="3 5" />
      </motion.g>
      <circle cx="100" cy="60" r="9" fill={MINT} />
      <circle cx="100" cy="60" r="3.4" fill="#101116" />
    </svg>
  )
}

export function EcommerceMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <path d="M34 26 h12 l10 46 h74 l12 -32 H56" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="82" cy="92" r="5" fill="none" stroke={PAPER} strokeWidth="2" />
      <circle cx="130" cy="92" r="5" fill="none" stroke={PAPER} strokeWidth="2" />
      <motion.g
        style={{ originX: '158px', originY: '86px' }}
        animate={reducedMotion ? {} : { scale: [0, 0, 1, 1] }}
        transition={loop(2.6, 0, 1.1)}
      >
        <circle cx="158" cy="86" r="13" fill={MINT} />
        <path d="M152 86 l4.5 4.5 L165 82" fill="none" stroke="#101116" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  )
}

export function MobileMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <rect x="76" y="8" width="48" height="104" rx="9" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.25" strokeWidth="1.6" />
      <rect x="94" y="14" width="12" height="3" rx="1.5" fill={PAPER} fillOpacity="0.3" />
      {[0, 1, 2].map((i) => (
        <motion.rect
          key={i} x="84" y={30 + i * 24} width="32" height="17" rx="3"
          fill={i === 0 ? MINT : '#24252D'}
          fillOpacity={i === 0 ? 0.85 : 1}
          animate={reducedMotion ? {} : { opacity: [0.25, 1, 1], y: reducedMotion ? undefined : [4, 0, 0] }}
          transition={loop(2.4, i * 0.35, 0.9)}
        />
      ))}
    </svg>
  )
}

/* ------------------------------------------- Données & Fintech */

export function FinanceMotif({ reducedMotion }: MotifProps) {
  const candles = [
    { x: 44, y: 62, h: 26, up: true },
    { x: 76, y: 48, h: 34, up: false },
    { x: 108, y: 54, h: 22, up: true },
    { x: 140, y: 34, h: 38, up: true },
  ]
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <path d="M24 100 H180" stroke={PAPER} strokeOpacity="0.18" strokeWidth="1.4" strokeDasharray="2 6" />
      {candles.map((c, i) => (
        <motion.g
          key={i}
          style={{ originX: `${c.x + 5}px`, originY: '100px' }}
          animate={reducedMotion ? {} : { scaleY: [0.25, 1] }}
          transition={loop(2.2, i * 0.22, 0.7)}
        >
          <line x1={c.x + 5} y1={c.y - 10} x2={c.x + 5} y2={c.y + c.h + 8} stroke={c.up ? MINT : GOLD} strokeWidth="1.6" />
          <rect x={c.x} y={c.y} width="10" height={c.h} rx="1.5" fill={c.up ? MINT : GOLD} fillOpacity="0.9" />
        </motion.g>
      ))}
    </svg>
  )
}

export function DatavizMotif({ reducedMotion }: MotifProps) {
  const bars = [38, 58, 30, 70]
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {bars.map((h, i) => (
        <motion.rect
          key={i} x={34 + i * 26} y={100 - h} width="14" height={h} rx="2"
          fill={i === 3 ? MINT : TEAL}
          style={{ originY: '100px' }}
          animate={reducedMotion ? {} : { scaleY: [1, 0.55 + ((i * 37) % 40) / 100, 1] }}
          transition={loop(2.4, i * 0.25)}
        />
      ))}
      <motion.circle
        cx="162" cy="34" r="14" fill="none" stroke={GOLD} strokeWidth="5"
        strokeDasharray="58 32" strokeLinecap="round"
        animate={reducedMotion ? {} : { rotate: 360 }}
        style={{ originX: '162px', originY: '34px' }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      />
      <path d="M24 100 H186" stroke={PAPER} strokeOpacity="0.18" strokeWidth="1.4" />
    </svg>
  )
}

export function PaiementMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <rect x="18" y="38" width="46" height="32" rx="5" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.3" strokeWidth="1.5" />
      <rect x="18" y="46" width="46" height="6" fill={MINT} fillOpacity="0.55" />
      <path d="M74 54 H122" stroke={PAPER} strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 5" />
      <motion.circle
        r="4" cy="54" fill={MINT}
        initial={false}
        animate={reducedMotion ? { cx: 122 } : { cx: [74, 122], opacity: [0, 1, 1, 0] }}
        transition={reducedMotion ? { duration: 0 } : { duration: 1.5, repeat: Infinity, ease: 'easeIn' }}
      />
      <motion.g
        style={{ originX: '150px', originY: '54px' }}
        animate={reducedMotion ? {} : { scale: [0.75, 0.75, 1.25, 1] }}
        transition={loop(1.5, 0.9, 1.2)}
      >
        <circle cx="150" cy="54" r="15" fill="none" stroke={MINT} strokeWidth="2.4" />
        <path d="M143.5 54.5 148.5 59.5 157 50.5" fill="none" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  )
}

/* --------------------------------------- Métier & Opérations */

export function LogistiqueMotif({ reducedMotion }: MotifProps) {
  const path = 'M24 92 C 60 92, 62 28, 102 28 S 150 78, 178 44'
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <path d={path} fill="none" stroke={PAPER} strokeOpacity="0.22" strokeWidth="2.2" strokeDasharray="5 6" />
      <circle cx="24" cy="92" r="5" fill="none" stroke={TEAL} strokeWidth="2" />
      <circle cx="178" cy="44" r="5" fill={GOLD} fillOpacity="0.9" />
      {reducedMotion ? (
        <circle cx="178" cy="44" r="4" fill={MINT} />
      ) : (
        <circle r="4.5" fill={MINT}>
          <animateMotion dur="3s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </svg>
  )
}

export function MunicipalMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <rect x="30" y="18" width="140" height="84" rx="7" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.22" strokeWidth="1.5" />
      <path d="M30 36 H170" stroke={PAPER} strokeOpacity="0.22" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={`r1-${i}`} x={42 + i * 32} y="46" width="24" height="14" rx="2.5" fill={i === 2 && !reducedMotion ? MINT : '#24252D'} fillOpacity={i === 2 ? 0.25 : 1} stroke={i === 2 ? MINT : 'transparent'} strokeWidth="1" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <rect key={`r2-${i}`} x={42 + i * 32} y="66" width="24" height="14" rx="2.5" fill="#24252D" />
      ))}
      <motion.g
        style={{ originX: '106px', originY: '53px' }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: [0, 0, 1], scale: [0.6, 0.6, 1.15, 1] }}
        transition={loop(2.8, 0, 1)}
      >
        <path d="M100 53.5 104.5 58 112 49.5" fill="none" stroke={MINT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  )
}

export function ImmobilierMotif({ reducedMotion }: MotifProps) {
  const windows = Array.from({ length: 12 }, (_, i) => i)
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <path d="M66 108 V30 L100 12 L134 30 V108 Z" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.25" strokeWidth="1.6" strokeLinejoin="round" />
      {windows.map((i) => {
        const col = i % 3
        const row = Math.floor(i / 3)
        return (
          <motion.rect
            key={i} x={80 + col * 18} y={38 + row * 17} width="9" height="8" rx="1"
            fill={MINT}
            animate={reducedMotion ? { opacity: 0.85 } : { opacity: [0.08, (i * 7) % 3 === 0 ? 0.95 : 0.22, 0.08] }}
            transition={loop(2.6, i * 0.18)}
          />
        )
      })}
      <circle cx="100" cy="12" r="2.4" fill={GOLD} />
    </svg>
  )
}

/* ----------------------------------- Personnes & Expériences */

export function RestaurationMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <rect x="22" y="46" width="34" height="52" rx="5" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.3" strokeWidth="1.5" transform="rotate(-12 39 72)" />
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={`M${64 + i * 10} ${54 - i * 8} a${26 + i * 12} ${26 + i * 12} 0 0 1 0 ${32 + i * 16}`}
          fill="none" stroke={MINT} strokeWidth="2" strokeLinecap="round"
          animate={reducedMotion ? { opacity: 0.7 } : { opacity: [0.1, 0.9, 0.1] }}
          transition={loop(1.8, i * 0.28)}
        />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.path
          key={i}
          d={`M${126 + i * 13} 30 l2.5 5.4 5.9.6-4.5 3.9 1.3 5.7-5.2-3-5.2 3 1.3-5.7-4.5-3.9 5.9-.6 Z`}
          fill={GOLD}
          stroke="none"
          animate={reducedMotion ? { opacity: 1 } : { opacity: [0.15, 0.15, 1], scale: [1, 1, 1.25, 1] }}
          transition={loop(2.6, i * 0.18, 1.4)}
        />
      ))}
      <rect x="112" y="66" width="74" height="5" rx="2.5" fill={MINT} fillOpacity="0.4" />
      <rect x="112" y="78" width="52" height="5" rx="2.5" fill={PAPER} fillOpacity="0.14" />
      <rect x="112" y="90" width="62" height="5" rx="2.5" fill={PAPER} fillOpacity="0.1" />
    </svg>
  )
}

export function SanteMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {[30, 60, 90].map((y) => (
        <path key={y} d={`M16 ${y} H184`} stroke={PAPER} strokeOpacity="0.06" strokeWidth="1" />
      ))}
      <motion.path
        d="M16 66 H52 L62 66 68 34 78 92 86 52 92 66 H120 L130 66 136 40 146 88 152 66 H184"
        fill="none" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
        initial={false}
        animate={reducedMotion ? { pathLength: 1 } : { pathLength: [0, 1] }}
        transition={reducedMotion ? { duration: 0 } : loop(2.4, 0, 0.8)}
      />
    </svg>
  )
}

export function EducationMotif({ reducedMotion }: MotifProps) {
  const nodes = [
    { x: 26, y: 88 }, { x: 74, y: 62 }, { x: 122, y: 70 }, { x: 172, y: 26 },
  ]
  const path = 'M26 88 C 48 78, 52 66, 74 62 S 108 74, 122 70 S 152 44, 172 26'
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <path d={path} fill="none" stroke={PAPER} strokeOpacity="0.18" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
      <motion.path
        d={path} fill="none" stroke={MINT} strokeWidth="2.2" strokeLinecap="round"
        initial={false}
        animate={reducedMotion ? { pathLength: 1 } : { pathLength: [0, 1] }}
        transition={reducedMotion ? { duration: 0 } : loop(2.8)}
      />
      {nodes.map((n, i) => (
        <motion.g key={i} animate={reducedMotion ? {} : { scale: [0.7, 0.7, 1.3, 1], opacity: [0.35, 0.35, 1, 1] }} transition={loop(2.8, i * 0.55, 0.6)}>
          <circle cx={n.x} cy={n.y} r="6.5" fill="#101116" stroke={i === nodes.length - 1 ? GOLD : MINT} strokeWidth="2" />
        </motion.g>
      ))}
    </svg>
  )
}

export function RhMotif({ reducedMotion }: MotifProps) {
  const cols = [14, 76, 138]
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {cols.map((x, i) => (
        <rect key={i} x={x} y="14" width="48" height="92" rx="6" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.14" />
      ))}
      {[34, 62, 90].map((y) => <rect key={y} x="20" y={y} width="36" height="20" rx="3" fill="#24252D" />)}
      <rect x="82" y="34" width="36" height="20" rx="3" fill="#24252D" />
      <rect x="144" y="62" width="36" height="20" rx="3" fill="#24252D" />
      <motion.rect
        width="36" height="20" rx="3" fill={MINT} fillOpacity="0.28" stroke={MINT} strokeWidth="1.6"
        initial={false}
        animate={reducedMotion ? { x: 144, y: 62 } : { x: [20, 82, 144], y: [90, 34, 62] }}
        transition={reducedMotion ? { duration: 0 } : { duration: 2.6, repeat: Infinity, repeatDelay: 1.1, ease: 'easeInOut' }}
      />
    </svg>
  )
}

/* --------------------------------------------- Médias & Sport */

export function EsportsMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {[30, 66].map((y) => <rect key={y} x="14" y={y} width="34" height="16" rx="3" fill="#24252D" stroke={PAPER} strokeOpacity="0.15" />)}
      <rect x="84" y="48" width="34" height="16" rx="3" fill="#24252D" stroke={MINT} strokeOpacity="0.6" />
      <path d="M48 38 H66 V56 H84 M48 74 H66 V56 M118 56 H136" fill="none" stroke={TEAL} strokeWidth="1.8" />
      <motion.path
        d="M152 34 h26 l-4 18 h-6 v10 h8 v6 h-22 v-6 h8 V52 h-6 Z"
        fill={GOLD} fillOpacity="0.92"
        animate={reducedMotion ? {} : { opacity: [0.35, 0.35, 1, 1], scale: [0.9, 0.9, 1.12, 1] }}
        transition={loop(2.8, 0, 1.1)}
        style={{ originX: '165px', originY: '52px' }}
      />
    </svg>
  )
}

export function MediasMotif({ reducedMotion }: MotifProps) {
  const bars = [16, 30, 44, 26, 52, 38, 22, 46, 30]
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {bars.map((h, i) => (
        <motion.rect
          key={i} x={16 + i * 13} y={60 - h / 2} width="6" height={h} rx="3"
          fill={i % 3 === 1 ? MINT : TEAL}
          style={{ originY: '60px' }}
          animate={reducedMotion ? {} : { scaleY: [1, 0.3 + ((i * 29) % 60) / 100, 1] }}
          transition={loop(1.5, i * 0.09)}
        />
      ))}
      <circle cx="100" cy="104" r="0.1" fill="none" />
    </svg>
  )
}

export function JeuxMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {[0, 1].map((i) => (
        <motion.circle
          key={i} cx="100" cy="52" fill="none" stroke={MINT} strokeWidth="1.6"
          initial={false}
          animate={reducedMotion ? { r: 30 + i * 16, opacity: 0.5 } : { r: [10, 46], opacity: [0.9, 0] }}
          transition={reducedMotion ? { duration: 0 } : { duration: 1.6, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }}
        />
      ))}
      <circle cx="100" cy="52" r="12" fill="none" stroke={MINT} strokeWidth="2.2" />
      <path d="M100 32 V44 M100 60 V72 M80 52 H92 M108 52 H120" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M52 108 H148" stroke={PAPER} strokeOpacity="0.15" strokeWidth="2" strokeLinecap="round" />
      <motion.path d="M52 108 H148" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeDasharray="8 200"
        animate={reducedMotion ? {} : { strokeDashoffset: [0, -208] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }} />
    </svg>
  )
}

/* --------------------------------- Tech & Infrastructure */

export function DevopsMotif({ reducedMotion }: MotifProps) {
  const containers = ['web', 'api', 'db']
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {containers.map((name, i) => (
        <g key={name}>
          <rect x="26" y={18 + i * 32} width="118" height="22" rx="4" fill="#1B1C22" stroke={PAPER} strokeOpacity="0.2" strokeWidth="1.4" />
          <path d={`M36 ${24 + i * 32} h8 v8 h-8 Z`} fill="none" stroke={TEAL} strokeWidth="1.4" />
          <text x="52" y={33.5 + i * 32} fill={PAPER} fillOpacity="0.75" fontSize="8.5" fontFamily="monospace">{name}</text>
          <motion.circle
            cx="172" cy={29 + i * 32} r="5"
            animate={reducedMotion ? { fill: MINT } : { fill: ['#3A3B44', '#3A3B44', MINT], scale: [1, 1, 1.35, 1] }}
            transition={loop(2.7, i * 0.5, 0.8)}
          />
        </g>
      ))}
    </svg>
  )
}

export function SecuriteMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      {[30, 58, 86].map((y, i) => (
        <motion.path
          key={i} d={`M14 ${y} h40`} stroke={GOLD} strokeWidth="2" strokeLinecap="round"
          initial={false}
          animate={reducedMotion ? { opacity: 0 } : { x: [0, 52], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.55, ease: 'easeIn' }}
        />
      ))}
      <path d="M124 16 L162 30 V58 C162 84 146 100 124 108 C102 100 86 84 86 58 V30 Z"
        fill="#1B1C22" stroke={MINT} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M112 61 l8.5 8.5 L140 48" fill="none" stroke={MINT} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ApiMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <text x="18" y="66" fill={TEAL} fontSize="17" fontFamily="monospace" fontWeight="bold">{'{'}</text>
      <rect x="52" y="30" width="96" height="52" rx="7" fill="#1B1C22" stroke={MINT} strokeOpacity="0.65" strokeWidth="1.6" />
      <text x="100" y="61" textAnchor="middle" fill={PAPER} fillOpacity="0.85" fontSize="13" fontFamily="monospace">{'</>'}</text>
      <text x="170" y="66" fill={TEAL} fontSize="17" fontFamily="monospace" fontWeight="bold">{'}'}</text>
      <motion.circle r="3.4" cy="98" fill={MINT}
        animate={reducedMotion ? { cx: 148 } : { cx: [52, 148], opacity: [0, 1, 1, 0] }}
        transition={reducedMotion ? { duration: 0 } : { duration: 1.4, repeat: Infinity, ease: 'easeIn' }} />
      <motion.circle r="3.4" cy="14" fill={GOLD}
        animate={reducedMotion ? { cx: 52 } : { cx: [148, 52], opacity: [0, 1, 1, 0] }}
        transition={reducedMotion ? { duration: 0 } : { duration: 1.4, repeat: Infinity, delay: 0.7, ease: 'easeIn' }} />
    </svg>
  )
}

export function DatabaseMotif({ reducedMotion }: MotifProps) {
  return (
    <svg viewBox="0 0 200 120" className="size-full" role="presentation">
      <ellipse cx="78" cy="26" rx="40" ry="11" fill="#1B1C22" stroke={MINT} strokeOpacity="0.7" strokeWidth="1.8" />
      <path d="M38 26 V88 M118 26 V88" stroke={MINT} strokeOpacity="0.7" strokeWidth="1.8" />
      <path d="M38 88 a40 11 0 0 0 80 0" fill="#1B1C22" stroke={MINT} strokeOpacity="0.7" strokeWidth="1.8" />
      {[46, 62, 78].map((y, i) => (
        <motion.line
          key={i} x1="52" y1={y} x2={104 - i * 12} y2={y}
          stroke={PAPER} strokeOpacity="0.5" strokeWidth="2"
          animate={reducedMotion ? { pathLength: 1 } : { pathLength: [0, 1] }}
          initial={false}
          transition={reducedMotion ? { duration: 0 } : loop(1.9, i * 0.4, 0.9)}
        />
      ))}
      <motion.g animate={reducedMotion ? {} : { x: [-14, 18, -14] }} transition={loop(3.4)}>
        <circle cx="158" cy="70" r="11" fill="none" stroke={GOLD} strokeWidth="2" />
        <line x1="166" y1="78" x2="178" y2="90" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}
