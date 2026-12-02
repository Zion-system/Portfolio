/**
 * Pont local pour le CV (PDF) affiché sur le site public.
 *
 * Stockage 100 % navigateur (clé `jeerry.admin.cv`), écrit par le panneau
 * d’administration (Médias → « CV (PDF) »). Aucun faux backend, aucun compte,
 * aucun envoi distant : le fichier vit dans le localStorage de l’appareil.
 *
 * Priorité d’affichage :
 *   1. le PDF téléversé depuis /admin (conservé sur cet appareil) ;
 *   2. sinon un éventuel `/cv-jeerry.pdf` présent dans le dépôt (déploiement
 *      public, visible par tous) ;
 *   3. sinon aucun bouton CV n’est affiché — jamais de lien factice.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'

const CV_STORAGE_KEY = 'jeerry.admin.cv'
const CV_EVENT = 'jeerry:cv'
export const DEFAULT_CV_URL = '/cv-jeerry.pdf'
/** Garde-fou localStorage : au-delà, le stockage du navigateur refuse souvent l’écriture. */
export const CV_MAX_BYTES = 3_500_000

export type StoredCv = {
  name: string
  size: number
  updatedAt: string
  dataUrl: string
}

const isString = (value: unknown): value is string => typeof value === 'string'

export function readStoredCv(): StoredCv | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CV_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const input = parsed as Record<string, unknown>
    const name = isString(input.name) ? input.name.trim() : ''
    const dataUrl = isString(input.dataUrl) ? input.dataUrl : ''
    if (!name || !dataUrl.startsWith('data:application/pdf')) return null
    const size = typeof input.size === 'number' && Number.isFinite(input.size) ? input.size : Math.round((dataUrl.length * 3) / 4)
    const updatedAt = isString(input.updatedAt) ? input.updatedAt : ''
    return { name, size, updatedAt, dataUrl }
  } catch {
    return null
  }
}

function emitChange() {
  window.dispatchEvent(new Event(CV_EVENT))
}

export function saveStoredCv(cv: StoredCv) {
  window.localStorage.setItem(CV_STORAGE_KEY, JSON.stringify(cv))
  emitChange()
}

export function clearStoredCv() {
  window.localStorage.removeItem(CV_STORAGE_KEY)
  emitChange()
}

/** Lecture async d’un File PDF en StoredCv ; rejette avec un message lisible en cas d’échec. */
export function readCvFile(file: File): Promise<StoredCv> {
  return new Promise((resolve, reject) => {
    const looksPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
    if (!looksPdf) {
      reject(new Error('Le fichier n’est pas un PDF.'))
      return
    }
    if (file.size > CV_MAX_BYTES) {
      reject(new Error(`PDF trop lourd (${(file.size / 1_048_576).toFixed(1)} Mo) — maximum ${(CV_MAX_BYTES / 1_048_576).toFixed(1)} Mo pour le stockage local.`))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'))
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      if (!dataUrl.startsWith('data:application/pdf')) {
        reject(new Error('Le fichier lu n’est pas un PDF valide.'))
        return
      }
      resolve({ name: file.name, size: file.size, updatedAt: new Date().toISOString(), dataUrl })
    }
    reader.readAsDataURL(file)
  })
}

export function formatCvSize(bytes: number) {
  return `${(bytes / 1_048_576).toFixed(2)} Mo`
}

/** Ouvre le CV : URL d’objet pour un PDF local (les navigateurs bloquent les data: en nouvel onglet), sinon le chemin du dépôt. */
export function openCv(cv: StoredCv | null) {
  if (cv) {
    try {
      const [head, body] = cv.dataUrl.split(',')
      const mime = head.match(/data:([^;,]+)/)?.[1] ?? 'application/pdf'
      const binary = window.atob(body)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }))
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      window.open(url, '_blank')
      return
    } catch {
      /* repli : le lien dépôt sera tenté ci-dessous */
    }
  }
  window.open(DEFAULT_CV_URL, '_blank', 'noopener')
}

// Cache de snapshot pour useSyncExternalStore (référence stable exigée).
let cachedRaw: string | null | undefined
let cachedValue: StoredCv | null = null

function snapshot(): StoredCv | null {
  const raw = typeof window === 'undefined' ? null : window.localStorage.getItem(CV_STORAGE_KEY)
  if (raw === cachedRaw) return cachedValue
  cachedRaw = raw
  cachedValue = readStoredCv()
  return cachedValue
}

function subscribeCv(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CV_STORAGE_KEY) callback()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(CV_EVENT, callback)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(CV_EVENT, callback)
  }
}

/** CV téléversé localement (ou null) — réactif entre onglets et après upload. */
export function useCv() {
  return useSyncExternalStore(subscribeCv, snapshot, () => null)
}

/** État combiné : CV local téléversé, sinon défaut dépôt éventuel (vérifié par HEAD). */
export function useCvStatus(): { cv: StoredCv | null; defaultAvailable: boolean; ready: boolean } {
  const cv = useCv()
  const [defaultAvailable, setDefaultAvailable] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let active = true
    fetch(DEFAULT_CV_URL, { method: 'HEAD' })
      .then((response) => {
        const type = response.headers.get('content-type') ?? ''
        if (active) setDefaultAvailable(response.ok && type.includes('pdf'))
      })
      .catch(() => {
        if (active) setDefaultAvailable(false)
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])
  return { cv, defaultAvailable, ready }
}
