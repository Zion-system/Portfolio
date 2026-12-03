// Client Supabase navigateur. La clé anon est publique par design : la
// sécurité vit dans les politiques RLS (0002), jamais dans ce fichier.
// Si la configuration est absente (build CI, .env.local vide), le client
// vaut null et le site public reste pleinement fonctionnel.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** true si les deux variables front sont définies (URL + clé anon publique). */
export const isSupabaseConfigured: boolean = Boolean(supabaseUrl && supabaseAnonKey)

/** null quand Supabase n'est pas configuré — les vues doivent dégrader proprement. */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null
