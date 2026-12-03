// Garde de session réelle (Supabase Auth + aal2 + admin_users) devant tout
// l'espace /admin. Aucun accès localStorage simulé : la source de vérité
// est le JWT aal2, vérifiée en base (RPC is_admin).
import { useEffect, useState } from 'react'
import { AdminIcon, adminNavigation, adminPathByPage, pageFromPath, type AdminPage } from './shared'
import AdminLogin from './AdminLogin'
import DashboardPage from './DashboardPage'
import ProjectsPage from './ProjectsPage'
import ServicesPage from './ServicesPage'
import MessagesPage from './MessagesPage'
import SkillsPage from './SkillsPage'
import MediaPage from './MediaPage'
import SettingsPage from './SettingsPage'
import { supabase } from '../../models/supabaseClient'
import { getCurrentAdminEmail, logAdminEvent, resolveAdminAuthState, type AdminAuthState } from '../../models/adminAuth'
import useIdleLogout from '../../controllers/useIdleLogout'
import useNoIndex from '../../controllers/useNoIndex'

const SESSION_TTL_MS = 30 * 60 * 1000

export default function AdminView() {
  const [page, setPage] = useState<AdminPage>(() => pageFromPath(window.location.pathname))
  const [authState, setAuthState] = useState<AdminAuthState>('loading')
  const [email, setEmail] = useState<string | null>(null)
  const [globalBusy, setGlobalBusy] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useNoIndex()

  useEffect(() => {
    let alive = true
    const refresh = () => {
      resolveAdminAuthState().then((state) => {
        if (alive) setAuthState(state)
      })
    }
    refresh()
    const subscription = supabase?.auth.onAuthStateChange(() => refresh()).data.subscription
    return () => {
      alive = false
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (authState !== 'ready') return
    let alive = true
    getCurrentAdminEmail().then((value) => {
      if (alive) setEmail(value)
    })
    return () => {
      alive = false
    }
  }, [authState])

  useIdleLogout(authState === 'ready', SESSION_TTL_MS, () => {
    void (async () => {
      try { await supabase?.auth.signOut({ scope: 'local' }) } catch { /* session déjà inactive */ }
      window.history.pushState({}, '', '/admin/login')
      setAuthState('signed-out')
    })()
  })

  useEffect(() => {
    const handlePopState = () => setPage(pageFromPath(window.location.pathname))
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (nextPage: AdminPage) => {
    const nextPath = `/admin/${adminPathByPage[nextPage]}`
    window.history.pushState({}, '', nextPath)
    window.scrollTo(0, 0)
    setPage(nextPage)
    setMenuOpen(false)
  }

  const handleLoginSuccess = () => {
    window.scrollTo(0, 0)
    resolveAdminAuthState().then((state) => setAuthState(state))
  }

  const localLogout = async () => {
    try { await supabase?.auth.signOut({ scope: 'local' }) } catch { /* session déjà inactive */ }
    window.history.pushState({}, '', '/admin/login')
    setAuthState('signed-out')
  }

  const globalLogout = async () => {
    if (globalBusy) return
    if (!window.confirm('Déconnecter TOUTES les sessions admin sur TOUS les appareils ?')) return
    setGlobalBusy(true)
    void logAdminEvent('admin.logout_global')
    try { await supabase?.auth.signOut({ scope: 'global' }) } catch { /* journalisation déjà envoyée */ }
    window.history.pushState({}, '', '/admin/login')
    setGlobalBusy(false)
    setAuthState('signed-out')
  }

  if (authState === 'loading') {
    return <div className="grid min-h-screen place-items-center bg-[#0C0D18]"><p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">Vérification de la session…</p></div>
  }

  if (authState === 'error') {
    return <div className="grid min-h-screen place-items-center bg-[#0C0D18] px-6 text-center text-[#F9F5F2]"><div className="max-w-md border border-white/10 bg-[#171B2B] p-8"><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#8B5CF6]">Session</p><h1 className="mt-4 text-2xl font-black tracking-[-0.05em]">Vérification impossible.</h1><p className="mt-4 text-sm leading-6 text-white/45">Le service d’authentification ne répond pas. Ton MFA reste armé : la session n’est PAS détruite, réessaie dans un instant.</p><button type="button" onClick={() => { setAuthState('loading'); void resolveAdminAuthState().then(setAuthState) }} className="mt-6 bg-[#01E1AA] px-5 py-3 text-xs font-black uppercase tracking-[0.1em] text-[#0B0F1A]">Réessayer</button></div></div>
  }

  if (authState === 'unauthorized') {
    return <div className="grid min-h-screen place-items-center bg-[#0C0D18] px-6 text-center text-[#F9F5F2]"><div className="max-w-md border border-white/10 bg-[#171B2B] p-8"><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#8B5CF6]">Accès refusé</p><h1 className="mt-4 text-2xl font-black tracking-[-0.05em]">Compte non autorisé.</h1><p className="mt-4 text-sm leading-6 text-white/45">{email ? <><span className="font-mono text-[#01E1AA]">{email}</span><br /></> : null}ce compte s’est authentifié (MFA valide) mais n’est pas enregistré dans <code>admin_users</code>. Contacte le mainteneur du site.</p><button type="button" onClick={() => void localLogout()} className="mt-6 border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white/70 transition hover:border-[#01E1AA] hover:text-[#01E1AA]">Se déconnecter</button></div></div>
  }

  if (authState === 'signed-out' || authState === 'unconfigured') {
    return <AdminLogin onSuccess={handleLoginSuccess} />
  }

  if (authState === 'need-mfa') {
    return <AdminLogin onSuccess={handleLoginSuccess} initialStep="mfa" />
  }

  const pageContent = page === 'dashboard' ? <DashboardPage navigate={navigate} /> : page === 'projects' ? <ProjectsPage /> : page === 'services' ? <ServicesPage /> : page === 'messages' ? <MessagesPage /> : page === 'skills' ? <SkillsPage /> : page === 'media' ? <MediaPage /> : <SettingsPage />

  return <div className="min-h-screen bg-[#0C0D18] text-[#F9F5F2] selection:bg-[#01E1AA]/30"><div className={`fixed inset-0 z-40 bg-black/50 transition lg:hidden ${menuOpen ? 'visible opacity-100' : 'invisible opacity-0'}`} onClick={() => setMenuOpen(false)} /><aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#101321] p-5 transition-transform lg:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}><div className="flex items-center justify-between border-b border-white/10 pb-6"><a href="/" className="text-lg font-black tracking-[-0.06em] text-white">JÉERRY<span className="text-[#01E1AA]">.DEV</span></a><button type="button" className="text-white/45 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu">×</button></div><p className="mt-7 font-mono text-[0.58rem] font-bold uppercase tracking-[0.15em] text-white/30">Administration</p><nav className="mt-4 space-y-1" aria-label="Navigation administrateur">{(['principal', 'contenu', 'système'] as const).map((section) => <div key={section} className="mb-6"><p className="mb-2 px-3 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-white/25">{section}</p>{adminNavigation.filter((item) => item.section === section).map((item) => <button type="button" key={item.id} onClick={() => navigate(item.id)} className={`flex w-full items-center gap-3 border-l-2 px-3 py-3 text-left text-sm transition ${page === item.id ? 'border-[#01E1AA] bg-[#01E1AA]/10 text-[#01E1AA]' : 'border-transparent text-white/55 hover:bg-white/[0.04] hover:text-white'}`}><AdminIcon id={item.id} />{item.label}</button>)}</div>)}</nav><div className="mt-auto border-t border-white/10 pt-5"><a href="/" className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.1em] text-white/45 transition hover:text-[#01E1AA]">← Retour au site</a><button type="button" onClick={() => void localLogout()} className="mt-4 text-xs font-bold uppercase tracking-[0.1em] text-white/30 transition hover:text-[#8B5CF6]">Se déconnecter</button><button type="button" onClick={() => void globalLogout()} disabled={globalBusy} className="mt-3 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-white/20 transition hover:text-[#8B5CF6] disabled:opacity-40">{globalBusy ? 'Déconnexion globale…' : 'Déconnecter partout (tous appareils)'}</button></div></aside><div className="min-h-screen lg:pl-64"><header className="sticky top-0 z-30 border-b border-white/10 bg-[#0C0D18]/90 backdrop-blur-xl"><div className="flex min-h-16 items-center gap-4 px-5 sm:px-8"><button type="button" className="border border-white/15 p-2 text-white/70 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">☰</button><div className="flex-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-white/30 sm:text-[0.62rem]">Session sécurisée — aal2 · MFA vérifié</div><div className="hidden items-center gap-4 border-l border-white/10 pl-5 sm:flex"><span className="text-right"><strong className="block max-w-[16rem] truncate text-xs text-white">{email ?? 'Administrateur'}</strong><small className="text-[0.6rem] text-white/35">Administrateur</small></span><span className="grid size-9 place-items-center bg-[#01E1AA] text-xs font-black text-[#0B0F1A]">{(email?.[0] ?? 'A').toUpperCase()}</span></div></div></header><main className="mx-auto max-w-[92rem] px-5 py-10 sm:px-8 sm:py-14">{pageContent}</main></div></div>
}
