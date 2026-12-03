// Client Supabase service_role — SERVEUR UNIQUEMENT (Vercel Functions).
// La clé service_role bypass RLS : elle ne sort JAMAIS côté navigateur
// et n'apparaît dans aucun bundle ni dans .env.example avec valeur.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export function supabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRoleKey) {
    throw new Error('Configuration serveur incomplète : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY requis.')
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
