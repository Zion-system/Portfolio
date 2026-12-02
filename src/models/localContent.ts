/**
 * Pont d’état entre le panneau d’administration local et le site public.
 *
 * Logique calquée sur l’organisation d’un portfolioData central type
 * `src/data/portfolioData.js` : les vues ne décident rien, elles lisent
 * une collection validée. Ici la source est le stockage local du navigateur
 * (clé `jeerry.admin.*`), écrite par l’espace d’administration.
 *
 * - Aucune donnée fictive n’est injectée : la base embarquée est vide.
 * - Le contenu est validé et réparé à la lecture (défense en profondeur).
 * - Les écritures notifient les abonnés (même onglet + autres onglets).
 * - Migration « seed-v6 » : les anciennes entrées de démonstration
 *   (Kivu, Lumen, Shift, Mwezi et les cinq services d’exemple) ainsi que les six
 *   projets placeholder repris du modèle de référence (JÉERRY.DEV, REVIO, MUNISPORT,
 *   AMATEUR2PRO, TRUCKFLOW, CLICK FAST) sont retirés du stockage local ;
 *   tout ajout réel saisi ensuite est conservé.
 */
import { useSyncExternalStore } from 'react'
import { projects as baseProjects, services as baseServices, type Project, type Service, type ServiceTechnology } from './portfolio'

export const PROJECTS_STORAGE_KEY = 'jeerry.admin.projects'
export const SERVICES_STORAGE_KEY = 'jeerry.admin.services'
const CONTENT_EVENT = 'jeerry:content'
const SEED_FLAG = 'jeerry.content.seed-v6'

const FICTIVE_PROJECT_TITLES = new Set(['Kivu', 'Lumen', 'Shift', 'Mwezi', 'Exemple illustratif', 'JÉERRY.DEV', 'REVIO', 'MUNISPORT', 'AMATEUR2PRO', 'TRUCKFLOW', 'CLICK FAST'])
const FICTIVE_SERVICE_TITLES = new Set([
  'Développement Full-Stack moderne',
  'Interfaces & expériences interactives',
  'Architecture & bases de données',
  'Déploiement & qualité',
  'Sécurité web applicative',
  'Développement d’applications web Full-Stack',
  'Interfaces & expériences 3D',
])

// Migration douce et unique : on retire uniquement les entrées de démo connues.
// Si une collection se retrouve vide après purge, la clé est supprimée pour laisser
// place aux données de base (les deux exemples publiés) plutôt que de figer un vide.
if (typeof window !== 'undefined' && !window.localStorage.getItem(SEED_FLAG)) {
  for (const [key, titles] of [[PROJECTS_STORAGE_KEY, FICTIVE_PROJECT_TITLES], [SERVICES_STORAGE_KEY, FICTIVE_SERVICE_TITLES]] as const) {
    try {
      const raw = window.localStorage.getItem(key)
      if (!raw) continue
      const rows: unknown = JSON.parse(raw)
      if (!Array.isArray(rows)) continue
      const kept = rows.filter((row) => row && typeof row === 'object' && typeof (row as { title?: unknown }).title === 'string' && !titles.has((row as { title: string }).title))
      if (kept.length === 0) window.localStorage.removeItem(key)
      else window.localStorage.setItem(key, JSON.stringify(kept))
    } catch {
      /* stockage illisible : on laisse en l’état pour ne jamais perdre de données utilisateur */
    }
  }
  window.localStorage.setItem(SEED_FLAG, '1')
}

const isString = (value: unknown): value is string => typeof value === 'string'
const cleanText = (value: unknown) => (isString(value) ? value.trim() : '')
const cleanMotif = (value: unknown) => {
  const motif = cleanText(value).toLowerCase()
  return /^[a-z0-9-]{1,40}$/.test(motif) ? motif : ''
}
const cleanStringArray = (value: unknown) => (Array.isArray(value) ? value.filter(isString).map((entry) => entry.trim()).filter(Boolean) : [])
const padNumber = (value: unknown, index: number) => {
  const raw = isString(value) ? value.trim() : String(index + 1)
  const numeric = Number.parseInt(raw, 10)
  return raw && Number.isFinite(numeric) ? raw.padStart(2, '0') : String(index + 1).padStart(2, '0')
}

export function sanitizeProject(value: unknown, index = 0): Project | null {
  if (!value || typeof value !== 'object') return null
  const input = value as Record<string, unknown>
  const title = cleanText(input.title)
  if (!title) return null
  return {
    number: padNumber(input.number, index),
    title,
    type: cleanText(input.type),
    description: cleanText(input.description),
    tags: cleanStringArray(input.tags),
    focus: cleanText(input.focus) || 'Projet',
    summary: cleanText(input.summary) || undefined,
    period: cleanText(input.period) || undefined,
    githubUrl: cleanText(input.githubUrl) || undefined,
    badge: cleanText(input.badge) || undefined,
    image: cleanText(input.image) || undefined,
    motif: cleanMotif(input.motif) || undefined,
  }
}

const cleanTechnologies = (value: unknown): ServiceTechnology[] | undefined => {
  if (!Array.isArray(value)) return undefined
  const rows = value
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
    .map((entry) => ({ name: cleanText(entry.name), role: cleanText(entry.role) }))
    .filter((entry) => entry.name)
  return rows.length ? rows : undefined
}

export function sanitizeService(value: unknown, index = 0): Service | null {
  if (!value || typeof value !== 'object') return null
  const input = value as Record<string, unknown>
  const title = cleanText(input.title)
  if (!title) return null
  return {
    number: padNumber(input.number, index),
    title,
    subtitle: cleanText(input.subtitle) || undefined,
    description: cleanText(input.description),
    longDescription: cleanText(input.longDescription) || undefined,
    tags: cleanStringArray(input.tags),
    details: cleanStringArray(input.details),
    deliverables: cleanStringArray(input.deliverables),
    technologies: cleanTechnologies(input.technologies),
  }
}

const byNumber = <T extends { number: string }>(a: T, b: T) => Number.parseInt(a.number, 10) - Number.parseInt(b.number, 10)

function readCollection<T extends { number: string }>(key: string, fallback: T[], sanitize: (value: unknown, index: number) => T | null): T[] {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return [...fallback]
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(sanitize).filter((entry): entry is T => Boolean(entry)).sort(byNumber)
  } catch {
    return []
  }
}

// Cache par clé : getSnapshot doit retourner une référence stable.
const cache = new Map<string, { raw: string | null; value: unknown }>()

function snapshotFor<T extends { number: string }>(key: string, fallback: T[], sanitize: (value: unknown, index: number) => T | null): T[] {
  const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(key)
  const cached = cache.get(key)
  if (cached && cached.raw === raw) return cached.value as T[]
  const value = readCollection(key, fallback, sanitize)
  cache.set(key, { raw, value })
  return value
}

function writeCollection<T extends { number: string }>(key: string, rows: T[], sanitize: (value: unknown, index: number) => T | null) {
  const cleaned = rows.map(sanitize).filter((entry): entry is T => Boolean(entry))
  window.localStorage.setItem(key, JSON.stringify(cleaned))
  cache.delete(key)
  window.dispatchEvent(new Event(CONTENT_EVENT))
  return cleaned
}

export const writeProjects = (rows: Project[]) => writeCollection(PROJECTS_STORAGE_KEY, rows, sanitizeProject)
export const writeServices = (rows: Service[]) => writeCollection(SERVICES_STORAGE_KEY, rows, sanitizeService)

function subscribeContent(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PROJECTS_STORAGE_KEY || event.key === SERVICES_STORAGE_KEY) callback()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(CONTENT_EVENT, callback)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(CONTENT_EVENT, callback)
  }
}

const projectsSnapshot = () => snapshotFor(PROJECTS_STORAGE_KEY, baseProjects, sanitizeProject)
const servicesSnapshot = () => snapshotFor(SERVICES_STORAGE_KEY, baseServices, sanitizeService)
const baseProjectsSnapshot = () => baseProjects
const baseServicesSnapshot = () => baseServices

/** Collections publiques réactives : toujours synchrones avec le panneau d’administration. */
export function useProjects() {
  return useSyncExternalStore(subscribeContent, projectsSnapshot, baseProjectsSnapshot)
}

export function useServices() {
  return useSyncExternalStore(subscribeContent, servicesSnapshot, baseServicesSnapshot)
}
