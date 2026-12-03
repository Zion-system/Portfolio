// Garde partagée des Functions admin : l'appelant DOIT présenter le JWT
// d'un utilisateur Supabase vivant ET présent dans admin_users (écriture
// SQL uniquement — aucune surface API pour modifier cette table).
import type { VercelRequest, VercelResponse } from './vercel-types'
import { supabaseAdmin } from './supabase-admin'

export interface AdminActor {
  id: string
  email: string
}

/** Retourne l'acteur admin, ou null après avoir déjà répondu 401/403. */
export async function requireAdmin(req: VercelRequest, res: VercelResponse): Promise<AdminActor | null> {
  const header = req.headers['authorization']
  const raw = Array.isArray(header) ? header[0] : header
  const match = raw?.match(/^Bearer\s+(.+)$/i)
  if (!match) {
    res.status(401).json({ error: 'unauthorized' })
    return null
  }
  const token = match[1]
  try {
    const admin = supabaseAdmin()
    const { data, error } = await admin.auth.getUser(token)
    const userId = data?.user?.id
    if (error || !userId) {
      res.status(401).json({ error: 'unauthorized' })
      return null
    }
    const { data: row, error: lookupError } = await admin
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userId)
      .maybeSingle()
    if (lookupError || !row) {
      res.status(403).json({ error: 'forbidden' })
      return null
    }
    return { id: userId, email: data.user?.email ?? '' }
  } catch {
    res.status(500).json({ error: 'server_misconfigured' })
    return null
  }
}
