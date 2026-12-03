// État de session admin + journalisation non bloquante des événements
// sensibles (connexion, déconnexion globale) vers l'audit_log côté serveur.
import { supabase } from './supabaseClient'

export type AdminAuthState =
  | 'loading'
  | 'unconfigured'
  | 'signed-out'
  | 'need-mfa'
  | 'ready'
  | 'unauthorized'
  | 'error'

/**
 * Résout l'état d'authentification de l'administrateur.
 * - need-mfa    : session aal1 (mot de passe OK, MFA pas encore vérifié)
 * - ready       : session aal2 ET membre confirmé de admin_users
 *                 (double verrou : JWT aal2 + RPC is_admin() SECURITY DEFINER)
 * - unauthorized: aal2 OK mais le compte n'est pas dans admin_users
 * - signed-out  : pas de session exploitable
 * - unconfigured: variables front absentes
 * - error       : échec transitoire (réseau) — la session n'est pas détruite
 */
export async function resolveAdminAuthState(): Promise<AdminAuthState> {
  if (!supabase) return 'unconfigured'
  try {
    const { data, error } = await supabase.auth.getSession()
    if (error) return 'error'
    if (!data.session) return 'signed-out'
    const { data: aal, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
    if (aalError) return 'error'
    if (aal?.currentLevel !== 'aal2') return 'need-mfa'
    // Second verrou, côté données : même en aal2, le compte doit être admin.
    // is_admin() est SECURITY DEFINER — lisible en RPC sans table granable.
    const { data: isAdmin, error: adminError } = await supabase.rpc('is_admin')
    if (adminError) return 'error'
    return isAdmin === true ? 'ready' : 'unauthorized'
  } catch {
    return 'error'
  }
}

/** Email de l'utilisateur courant (null si déconnecté) — pour l'en-tête admin. */
export async function getCurrentAdminEmail(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.user.email ?? null
}

export type AdminAuditAction = 'admin.connexion' | 'admin.logout_global'

/**
 * Écrit une ligne dans audit_log via la Vercel Function /api/admin-audit
 * (service_role — jamais côté navigateur). Fire-and-forget : un échec ne
 * bloque ni la connexion ni la déconnexion, il est seulement journalisé
 * en console.
 */
export async function logAdminEvent(action: AdminAuditAction): Promise<void> {
  if (!supabase) return
  try {
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (!token) return
    await fetch('/api/admin-audit', {
      method: 'POST',
      keepalive: true,
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action }),
    })
  } catch (error) {
    console.warn('[admin] journalisation échouée (non bloquant) :', error)
  }
}
