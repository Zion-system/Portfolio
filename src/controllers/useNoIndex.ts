// Injecte <meta name="robots" content="noindex, nofollow, noarchive">
// tant que l'espace /admin est monté. Le header X-Robots-Tag sera posé
// côté Vercel (vercel.json, étape 9) — ce meta couvre le rendu client.
import { useEffect } from 'react'

export default function useNoIndex(): void {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow, noarchive'
    document.head.appendChild(meta)
    return () => {
      meta.remove()
    }
  }, [])
}
