// Coupe depuis AdminView.tsx (étape 0) — comportement identique.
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

export default function AdminView() {
  const [page, setPage] = useState<AdminPage>(() => pageFromPath(window.location.pathname))
  const [authenticated, setAuthenticated] = useState(() => window.localStorage.getItem('jeerry.admin.session') === 'active')
  const [menuOpen, setMenuOpen] = useState(false)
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

  const logout = () => {
    window.localStorage.removeItem('jeerry.admin.session')
    window.history.pushState({}, '', '/admin/login')
    setAuthenticated(false)
  }

  if (!authenticated) return <AdminLogin onSuccess={() => { window.scrollTo(0, 0); setAuthenticated(true); navigate('dashboard') }} />

  const pageContent = page === 'dashboard' ? <DashboardPage navigate={navigate} /> : page === 'projects' ? <ProjectsPage /> : page === 'services' ? <ServicesPage /> : page === 'messages' ? <MessagesPage /> : page === 'skills' ? <SkillsPage /> : page === 'media' ? <MediaPage /> : <SettingsPage />

  return <div className="min-h-screen bg-[#0C0D18] text-[#F9F5F2] selection:bg-[#01E1AA]/30"><div className={`fixed inset-0 z-40 bg-black/50 transition lg:hidden ${menuOpen ? 'visible opacity-100' : 'invisible opacity-0'}`} onClick={() => setMenuOpen(false)} /><aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#101321] p-5 transition-transform lg:translate-x-0 ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}><div className="flex items-center justify-between border-b border-white/10 pb-6"><a href="/" className="text-lg font-black tracking-[-0.06em] text-white">JÉERRY<span className="text-[#01E1AA]">.DEV</span></a><button type="button" className="text-white/45 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Fermer le menu">×</button></div><p className="mt-7 font-mono text-[0.58rem] font-bold uppercase tracking-[0.15em] text-white/30">Administration</p><nav className="mt-4 space-y-1" aria-label="Navigation administrateur">{(['principal', 'contenu', 'système'] as const).map((section) => <div key={section} className="mb-6"><p className="mb-2 px-3 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-white/25">{section}</p>{adminNavigation.filter((item) => item.section === section).map((item) => <button type="button" key={item.id} onClick={() => navigate(item.id)} className={`flex w-full items-center gap-3 border-l-2 px-3 py-3 text-left text-sm transition ${page === item.id ? 'border-[#01E1AA] bg-[#01E1AA]/10 text-[#01E1AA]' : 'border-transparent text-white/55 hover:bg-white/[0.04] hover:text-white'}`}><AdminIcon id={item.id} />{item.label}</button>)}</div>)}</nav><div className="mt-auto border-t border-white/10 pt-5"><a href="/" className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.1em] text-white/45 transition hover:text-[#01E1AA]">← Retour au site</a><button type="button" onClick={logout} className="mt-4 text-xs font-bold uppercase tracking-[0.1em] text-white/30 transition hover:text-[#8B5CF6]">Se déconnecter</button></div></aside><div className="min-h-screen lg:pl-64"><header className="sticky top-0 z-30 border-b border-white/10 bg-[#0C0D18]/90 backdrop-blur-xl"><div className="flex min-h-16 items-center gap-4 px-5 sm:px-8"><button type="button" className="border border-white/15 p-2 text-white/70 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Ouvrir le menu">☰</button><div className="flex-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-white/30 sm:text-[0.62rem]">Administration locale — contenu public</div><div className="hidden items-center gap-4 border-l border-white/10 pl-5 sm:flex"><span className="text-right"><strong className="block text-xs text-white">Jéerry Ndombi</strong><small className="text-[0.6rem] text-white/35">Administrateur</small></span><span className="grid size-9 place-items-center bg-[#01E1AA] text-xs font-black text-[#0B0F1A]">JN</span></div></div></header><main className="mx-auto max-w-[92rem] px-5 py-10 sm:px-8 sm:py-14">{pageContent}</main></div></div>
}
