// Déconnexion automatique après `timeoutMs` sans activité utilisateur.
// Écoute passive, timer réinitialisé à chaque interaction (throttling 1 s).
import { useEffect, useRef } from 'react'

export default function useIdleLogout(active: boolean, timeoutMs: number, onTimeout: () => void): void {
  const callbackRef = useRef(onTimeout)

  useEffect(() => {
    callbackRef.current = onTimeout
  }, [onTimeout])

  useEffect(() => {
    if (!active) return undefined

    let timer = 0
    let lastReset = 0
    const events = ['pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart', 'mousemove'] as const

    const reset = () => {
      const now = Date.now()
      if (now - lastReset < 1000) return
      lastReset = now
      window.clearTimeout(timer)
      timer = window.setTimeout(() => callbackRef.current(), timeoutMs)
    }

    for (const name of events) window.addEventListener(name, reset, { passive: true })
    timer = window.setTimeout(() => callbackRef.current(), timeoutMs)

    return () => {
      window.clearTimeout(timer)
      for (const name of events) window.removeEventListener(name, reset)
    }
  }, [active, timeoutMs])
}
