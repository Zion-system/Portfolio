// POST /api/admin-audit — journalise un événement admin sensible dans
// audit_log (via service_role). L'appelant doit être un admin Supabase
// vivant (Bearer JWT). Actions acceptées : admin.connexion, admin.logout_global.
// Corps : { "action": "admin.connexion" | "admin.logout_global" } — zod validé.
import { z } from 'zod'
import type { VercelRequest, VercelResponse } from './_lib/vercel-types'
import { requireAdmin } from './_lib/admin-guard'
import { supabaseAdmin } from './_lib/supabase-admin'

const bodySchema = z.object({
  action: z.enum(['admin.connexion', 'admin.logout_global']),
})

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  res.setHeader('x-robots-tag', 'noindex')
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    res.status(405).json({ error: 'method_not_allowed' })
    return
  }

  const actor = await requireAdmin(req, res)
  if (!actor) return

  const parsed = bodySchema.safeParse(req.body ?? {})
  if (!parsed.success) {
    res.status(400).json({ error: 'invalid_body' })
    return
  }

  try {
    const admin = supabaseAdmin()
    const userAgent = req.headers['user-agent']
    const { error } = await admin.from('audit_log').insert({
      actor: actor.id,
      action: parsed.data.action,
      table_name: null,
      row_id: actor.id,
      new_data: {
        email: actor.email,
        user_agent: typeof userAgent === 'string' ? userAgent.slice(0, 400) : null,
      },
    })
    if (error) {
      console.error('[admin-audit] insert failed:', error.message)
      res.status(500).json({ error: 'audit_failed' })
      return
    }
    res.status(200).json({ ok: true })
  } catch (error) {
    console.error('[admin-audit] fatal:', error)
    res.status(500).json({ error: 'server_misconfigured' })
  }
}
