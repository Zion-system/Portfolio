// Coupe depuis AdminView.tsx (étape 0) — comportement identique.
import type { ReactNode } from 'react'

export type AdminPage = 'dashboard' | 'projects' | 'services' | 'messages' | 'skills' | 'media' | 'settings'

type NavItem = { id: AdminPage; label: string; section: 'principal' | 'contenu' | 'système' }

export const adminNavigation: NavItem[] = [
  { id: 'dashboard', label: 'Vue d’ensemble', section: 'principal' },
  { id: 'projects', label: 'Projets', section: 'contenu' },
  { id: 'services', label: 'Services', section: 'contenu' },
  { id: 'messages', label: 'Messages', section: 'contenu' },
  { id: 'skills', label: 'Compétences', section: 'contenu' },
  { id: 'media', label: 'Médias', section: 'contenu' },
  { id: 'settings', label: 'Paramètres', section: 'système' },
]

export const mediaItems = [
  { name: 'jeerry-portrait-bw.jpg', label: 'Portrait principal', src: '/images/jeerry-portrait-bw.jpg' },
  { name: 'jeerry-collaboration.jpeg', label: 'Collaboration', src: '/images/jeerry-collaboration.jpeg' },
  { name: 'jeerry-street.jpeg', label: 'Hors écran', src: '/images/jeerry-street.jpeg' },
  { name: 'jeerry-office.jpeg', label: 'Au bureau', src: '/images/jeerry-office.jpeg' },
]

export const adminPathByPage: Record<AdminPage, string> = {
  dashboard: 'dashboard',
  projects: 'projets',
  services: 'services',
  messages: 'messages',
  skills: 'competences',
  media: 'medias',
  settings: 'parametres',
}

export function pageFromPath(pathname: string): AdminPage {
  const segment = pathname.split('/')[2] ?? 'dashboard'
  const aliases: Record<string, AdminPage> = { dashboard: 'dashboard', projets: 'projects', projects: 'projects', services: 'services', messages: 'messages', competences: 'skills', skills: 'skills', medias: 'media', media: 'media', parametres: 'settings', settings: 'settings' }
  return aliases[segment] ?? 'dashboard'
}

export function AdminIcon({ id }: { id: AdminPage }) {
  const paths: Record<AdminPage, string> = {
    dashboard: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    projects: 'M4 5h16v14H4zM8 5v14M8 9h12',
    services: 'M5 5h14M5 12h14M5 19h9',
    messages: 'M4 5h16v12H8l-4 3zM8 9h8M8 13h5',
    skills: 'M5 5h14v14H5zM9 9h6M9 13h6M9 17h3',
    media: 'M4 5h16v14H4zM7 15l3-3 3 3 2-2 3 3M8 9h.01',
    settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 12h2M18 12h2M12 4v2M12 18v2',
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[17px] fill-none stroke-current stroke-[1.5] stroke-linecap-round stroke-linejoin-round"><path d={paths[id]} /></svg>
}

export function AdminButton({ children, onClick, secondary = false }: { children: ReactNode; onClick?: () => void; secondary?: boolean }) {
  return <button type="button" onClick={onClick} className={`inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-xs font-bold transition ${secondary ? 'border-white/15 bg-white/[0.03] text-white/70 hover:border-[#01E1AA] hover:text-[#01E1AA]' : 'border-[#01E1AA] bg-[#01E1AA] text-[#0B0F1A] hover:bg-[#B9F4E2]'}`}>{children}</button>
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E8E8E5]/10 pb-7"><div><p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">{eyebrow}</p><h1 className="mt-3 text-4xl font-black tracking-[-0.07em] text-[#F9F5F2] sm:text-5xl">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#F9F5F2]/55">{description}</p></div>{action}</div>
}

export function MetricRow({ label, value, accent }: { label: string; value: string | number; accent: string }) {
  return <div className="border border-white/10 bg-[#171B2B] p-5"><span className="block font-mono text-[0.58rem] uppercase tracking-[0.14em] text-white/40">{label}</span><strong className={`mt-4 block text-4xl font-black tracking-[-0.08em] ${accent}`}>{value}</strong></div>
}

export function nextNumber(rows: { number: string }[]) {
  const max = rows.reduce((acc, row) => Math.max(acc, Number.parseInt(row.number, 10) || 0), 0)
  return String(max + 1).padStart(2, '0')
}
