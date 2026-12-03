// Connexion admin réelle : email + mot de passe (Supabase Auth), puis
// vérification TOTP (challenge aal2) ou enrôlement au premier login.
// Aucun identifiant de démonstration ; erreurs génériques (pas d'oracle).
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { isSupabaseConfigured, supabase } from './../../models/supabaseClient'
import { logAdminEvent } from '../../models/adminAuth'

type Step = 'password' | 'mfa' | 'enroll'

export default function AdminLogin({ onSuccess, initialStep = 'password' }: { onSuccess: () => void; initialStep?: 'password' | 'mfa' }) {
  const [step, setStep] = useState<Step>(initialStep)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [factorId, setFactorId] = useState<string | null>(null)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [secret, setSecret] = useState<string | null>(null)

  /** Enchaîne challenge (facteur vérifié existant) ou enrôlement (premier login MFA). */
  const beginMfaFlow = useCallback(async () => {
    if (!supabase) return
    setBusy(true)
    setError(null)
    try {
      const { data: factors, error: factorsError } = await supabase.auth.mfa.listFactors()
      if (factorsError) {
        setError('Impossible de lire les facteurs MFA — réessayez.')
        return
      }
      // NB : factors.totp ne contient que des facteurs VÉRIFIÉS (type).
      const verified = factors?.totp?.[0]
      if (verified) {
        setFactorId(verified.id)
        setStep('mfa')
        return
      }
      // Nettoie les enrôlements interrompus (data.all = tous statuts).
      for (const dangling of (factors?.all ?? []).filter((factor) => factor.factor_type === 'totp' && factor.status === 'unverified')) {
        try { await supabase.auth.mfa.unenroll({ factorId: dangling.id }) } catch { /* non bloquant */ }
      }
      const { data: enrollment, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'portfolio-admin' })
      if (enrollError || !enrollment) {
        setError('Impossible de démarrer l’enrôlement TOTP — réessayez.')
        return
      }
      setFactorId(enrollment.id)
      setQrCode(enrollment.totp.qr_code)
      setSecret(enrollment.totp.secret)
      setStep('enroll')
    } finally {
      setBusy(false)
    }
  }, [])

  // Arrivée depuis la garde avec une session aal1 en attente de MFA.
  useEffect(() => {
    if (initialStep === 'mfa') void beginMfaFlow()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || busy) return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    if (!email || !password) {
      setError('Renseigne l’email et le mot de passe.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (signInError) {
      const raw = (signInError.message ?? '').toLowerCase()
      const status = (signInError as { status?: number }).status
      if (status === 429 || raw.includes('too many')) {
        setError('Trop de tentatives — patientez quelques minutes avant de réessayer.')
      } else if (raw.includes('invalid login credentials')) {
        setError('Email ou mot de passe incorrect.')
      } else {
        setError('Connexion impossible — vérifiez le réseau et réessayez.')
      }
      return
    }
    await beginMfaFlow()
  }

  const verifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || busy) return
    const form = new FormData(event.currentTarget)
    const code = String(form.get('code') ?? '').replace(/\D/g, '').slice(0, 6)
    if (code.length !== 6) {
      setError('Le code TOTP fait 6 chiffres.')
      return
    }
    if (!factorId) {
      setError('Facteur MFA introuvable — recommencez la connexion.')
      return
    }
    setBusy(true)
    setError(null)
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code })
    setBusy(false)
    if (verifyError) {
      setError('Code invalide ou expiré — réessayez.')
      return
    }
    void logAdminEvent('admin.connexion')
    onSuccess()
  }

  const backToPassword = async () => {
    if (supabase) {
      try { await supabase.auth.signOut({ scope: 'local' }) } catch { /* session déjà inactive */ }
    }
    setStep('password')
    setFactorId(null)
    setQrCode(null)
    setSecret(null)
    setError(null)
  }

  const heading = step === 'password' ? 'Ouvrir l’espace\nde travail.' : step === 'mfa' ? 'Vérification\nen deux temps.' : 'Enrôler le\npassage secret.'

  return (
    <div className="grid min-h-screen place-items-center bg-[#0C0D18] px-6 text-[#F9F5F2]">
      <form onSubmit={step === 'password' ? handlePasswordSubmit : verifyCode} className="w-full max-w-md border border-white/10 bg-[#171B2B] p-7 sm:p-10">
        <p className="text-lg font-black tracking-[-0.06em]">JÉERRY<span className="text-[#01E1AA]">.DEV</span></p>
        <p className="mt-10 font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">Administration / connexion</p>
        <h1 className="mt-4 whitespace-pre-line text-4xl font-black leading-[1.02] tracking-[-0.08em]">{heading}</h1>

        {!isSupabaseConfigured && (
          <p className="mt-6 border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 p-4 text-xs leading-5 text-[#C9B8F5]">
            Configuration Supabase absente (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).<br />
            Le site public fonctionne normalement ; renseigne <code>.env.local</code> pour tester l’administration en local.
          </p>
        )}

        {step === 'password' && (
          <>
            <p className="mt-5 text-sm leading-6 text-white/45">Compte administrateur réel, protégé par MFA. Aucune session n’est simulée.</p>
            <label className="mt-10 block border-b border-white/20 pb-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white/45">Email
              <input required type="email" name="email" autoComplete="email" disabled={!isSupabaseConfigured || busy} className="mt-3 block w-full bg-transparent text-base normal-case tracking-normal text-white outline-none disabled:opacity-40" placeholder="vous@exemple.com" />
            </label>
            <label className="mt-8 block border-b border-white/20 pb-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white/45">Mot de passe
              <input required type="password" name="password" autoComplete="current-password" disabled={!isSupabaseConfigured || busy} className="mt-3 block w-full bg-transparent text-base normal-case tracking-normal text-white outline-none disabled:opacity-40" placeholder="••••••••••••" />
            </label>
          </>
        )}

        {step === 'mfa' && (
          <>
            <p className="mt-5 text-sm leading-6 text-white/45">Mot de passe accepté. Entre le code à 6 chiffres de ton application d’authentification pour atteindre le niveau <span className="font-mono text-[#01E1AA]">aal2</span>.</p>
            <label className="mt-10 block border-b border-white/20 pb-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white/45">Code TOTP
              <input required type="text" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} disabled={busy} autoFocus className="mt-3 block w-full bg-transparent font-mono text-2xl tracking-[0.4em] text-white outline-none disabled:opacity-40" placeholder="000000" />
            </label>
            <button type="button" onClick={() => void backToPassword()} className="mt-5 text-xs text-white/40 transition hover:text-[#01E1AA]">← Utiliser un autre compte</button>
          </>
        )}

        {step === 'enroll' && (
          <>
            <p className="mt-5 text-sm leading-6 text-white/45">Premier passage MFA. Scanne ce QR code avec ton application (1Password, Aegis, Google Authenticator…), puis entre le code généré.</p>
            {qrCode && <img src={qrCode} alt="QR code d’enrôlement TOTP" className="mx-auto mt-6 border border-white/10 bg-white p-2" width={176} height={176} />}
            {secret && (
              <p className="mt-4 break-all border border-white/10 bg-black/40 p-3 font-mono text-[0.65rem] leading-5 text-[#01E1AA]">
                Secret (saisie manuelle) :<br />{secret}
              </p>
            )}
            <label className="mt-6 block border-b border-white/20 pb-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white/45">Code TOTP
              <input required type="text" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} disabled={busy} autoFocus className="mt-3 block w-full bg-transparent font-mono text-2xl tracking-[0.4em] text-white outline-none disabled:opacity-40" placeholder="000000" />
            </label>
            <button type="button" onClick={() => void backToPassword()} className="mt-5 text-xs text-white/40 transition hover:text-[#01E1AA]">← Recommencer</button>
          </>
        )}

        {error && <p role="alert" className="mt-5 border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 p-3 text-xs leading-5 text-[#C9B8F5]">{error}</p>}

        <button type="submit" disabled={busy || !isSupabaseConfigured} className="mt-8 w-full bg-[#01E1AA] px-5 py-3 text-xs font-black uppercase tracking-[0.1em] text-[#0B0F1A] transition disabled:cursor-not-allowed disabled:opacity-40">
          {busy ? 'Un instant…' : step === 'password' ? 'Continuer ↗' : step === 'mfa' ? 'Vérifier le code ↗' : 'Activer le MFA ↗'}
        </button>
        <a href="/" className="mt-6 block text-center text-xs text-white/45 transition hover:text-[#01E1AA]">← Retour au site public</a>
      </form>
    </div>
  )
}
