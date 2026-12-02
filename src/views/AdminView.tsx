import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { footerContent, tools, workMethod, type Project, type Service } from '../models/portfolio'
import { useProjects, useServices, writeProjects, writeServices } from '../models/localContent'
import { MOTIF_FAMILIES, domainMotifs } from './components/motifs/motifCatalog'
import { clearStoredCv, formatCvSize, openCv, readCvFile, saveStoredCv, useCv } from '../models/cvContent'

type AdminPage = 'dashboard' | 'projects' | 'services' | 'messages' | 'skills' | 'media' | 'settings'

type NavItem = { id: AdminPage; label: string; section: 'principal' | 'contenu' | 'système' }

const adminNavigation: NavItem[] = [
  { id: 'dashboard', label: 'Vue d’ensemble', section: 'principal' },
  { id: 'projects', label: 'Projets', section: 'contenu' },
  { id: 'services', label: 'Services', section: 'contenu' },
  { id: 'messages', label: 'Messages', section: 'contenu' },
  { id: 'skills', label: 'Compétences', section: 'contenu' },
  { id: 'media', label: 'Médias', section: 'contenu' },
  { id: 'settings', label: 'Paramètres', section: 'système' },
]

const mediaItems = [
  { name: 'jeerry-portrait-bw.jpg', label: 'Portrait principal', src: '/images/jeerry-portrait-bw.jpg' },
  { name: 'jeerry-collaboration.jpeg', label: 'Collaboration', src: '/images/jeerry-collaboration.jpeg' },
  { name: 'jeerry-street.jpeg', label: 'Hors écran', src: '/images/jeerry-street.jpeg' },
  { name: 'jeerry-office.jpeg', label: 'Au bureau', src: '/images/jeerry-office.jpeg' },
]

const adminPathByPage: Record<AdminPage, string> = {
  dashboard: 'dashboard',
  projects: 'projets',
  services: 'services',
  messages: 'messages',
  skills: 'competences',
  media: 'medias',
  settings: 'parametres',
}

function pageFromPath(pathname: string): AdminPage {
  const segment = pathname.split('/')[2] ?? 'dashboard'
  const aliases: Record<string, AdminPage> = { dashboard: 'dashboard', projets: 'projects', projects: 'projects', services: 'services', messages: 'messages', competences: 'skills', skills: 'skills', medias: 'media', media: 'media', parametres: 'settings', settings: 'settings' }
  return aliases[segment] ?? 'dashboard'
}

function AdminIcon({ id }: { id: AdminPage }) {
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

function AdminButton({ children, onClick, secondary = false }: { children: ReactNode; onClick?: () => void; secondary?: boolean }) {
  return <button type="button" onClick={onClick} className={`inline-flex items-center justify-center gap-2 border px-4 py-2.5 text-xs font-bold transition ${secondary ? 'border-white/15 bg-white/[0.03] text-white/70 hover:border-[#01E1AA] hover:text-[#01E1AA]' : 'border-[#01E1AA] bg-[#01E1AA] text-[#0B0F1A] hover:bg-[#B9F4E2]'}`}>{children}</button>
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[#E8E8E5]/10 pb-7"><div><p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">{eyebrow}</p><h1 className="mt-3 text-4xl font-black tracking-[-0.07em] text-[#F9F5F2] sm:text-5xl">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[#F9F5F2]/55">{description}</p></div>{action}</div>
}

function MetricRow({ label, value, accent }: { label: string; value: string | number; accent: string }) {
  return <div className="border border-white/10 bg-[#171B2B] p-5"><span className="block font-mono text-[0.58rem] uppercase tracking-[0.14em] text-white/40">{label}</span><strong className={`mt-4 block text-4xl font-black tracking-[-0.08em] ${accent}`}>{value}</strong></div>
}

function DashboardPage({ navigate }: { navigate: (page: AdminPage) => void }) {
  const projectRows = useProjects()
  const serviceRows = useServices()
  return <div className="space-y-10"><PageHeading eyebrow="01 / synthèse" title="Vue d’ensemble" description="Le contenu public du portfolio, regroupé dans une interface d’administration lisible." action={<AdminButton onClick={() => navigate('projects')}>Gérer les projets <span>↗</span></AdminButton>} /><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><MetricRow label="Projets publiés" value={projectRows.length} accent="text-[#01E1AA]" /><MetricRow label="Services publiés" value={serviceRows.length} accent="text-[#8B5CF6]" /><MetricRow label="Étapes méthode" value={workMethod.length} accent="text-[#FBBF24]" /><MetricRow label="Médias locaux" value={mediaItems.length} accent="text-[#B9F4E2]" /></div><div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]"><section className="border border-white/10 bg-[#171B2B] p-5 sm:p-7" aria-labelledby="admin-publish-title"><div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4"><h2 id="admin-publish-title" className="font-bold text-white">Contenu publié</h2><span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35">stockage local</span></div><div className="mt-6 divide-y divide-white/10"><button type="button" onClick={() => navigate('services')} className="flex w-full flex-wrap items-baseline justify-between gap-4 py-5 text-left transition hover:bg-white/[0.03]"><span><strong className="block text-sm text-white">Services</strong><small className="text-[0.62rem] text-white/40">Prestations visibles sur le site public</small></span><span className="font-mono text-2xl text-[#8B5CF6]">{String(serviceRows.length).padStart(2, '0')}</span></button><button type="button" onClick={() => navigate('projects')} className="flex w-full flex-wrap items-baseline justify-between gap-4 py-5 text-left transition hover:bg-white/[0.03]"><span><strong className="block text-sm text-white">Projets</strong><small className="text-[0.62rem] text-white/40">Réalisations publiées dans la galerie</small></span><span className="font-mono text-2xl text-[#01E1AA]">{String(projectRows.length).padStart(2, '0')}</span></button><p className="pt-5 text-[0.65rem] leading-6 text-white/35">Aucune statistique distante n’est simulée : seul le contenu réel du stockage local est compté.</p></div></section><section className="border border-white/10 bg-[#171B2B] p-5 sm:p-7" aria-labelledby="admin-recent-title"><div className="flex items-center justify-between border-b border-white/10 pb-4"><h2 id="admin-recent-title" className="font-bold text-white">Derniers projets</h2><button type="button" onClick={() => navigate('projects')} className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#01E1AA]">Tout voir</button></div>{projectRows.length === 0 ? <p className="py-10 text-center text-sm leading-6 text-white/40">Aucun projet publié pour l’instant.<br />Ajoute le premier depuis l’éditeur.</p> : <div className="divide-y divide-white/10">{projectRows.slice(0, 4).map((project) => <button key={project.number} type="button" onClick={() => navigate('projects')} className="grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-4 text-left transition hover:bg-white/[0.03]"><span className="font-mono text-xs text-[#01E1AA]">{project.number}</span><span><strong className="block text-sm text-white">{project.title}</strong><small className="text-[0.62rem] text-white/40">{project.focus}</small></span><span className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#01E1AA]">Publié</span></button>)}</div>}</section></div><section className="border border-white/10 bg-[#171B2B] p-5 sm:p-7"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4"><div><h2 className="font-bold text-white">Messages récents</h2><p className="mt-1 text-xs text-white/40">Les messages reçus seront affichés ici lorsqu’une source sera connectée.</p></div><button type="button" onClick={() => navigate('messages')} className="text-[0.6rem] font-bold uppercase tracking-[0.1em] text-[#01E1AA]">Ouvrir les messages</button></div><div className="py-10 text-center font-mono text-[0.62rem] uppercase tracking-[0.12em] text-white/35">Aucun message synchronisé</div></section></div>
}

function nextNumber(rows: { number: string }[]) {
  const max = rows.reduce((acc, row) => Math.max(acc, Number.parseInt(row.number, 10) || 0), 0)
  return String(max + 1).padStart(2, '0')
}

function ProjectsPage() {
  const rows = useProjects()
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<Project | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isEditing = draft !== null && rows.some((row) => row.number === draft.number)
  const filtered = useMemo(() => rows.filter((project) => `${project.title} ${project.type} ${project.focus} ${project.badge ?? ''} ${project.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase())), [rows, search])
  const selectDraft = (next: Project | null) => { setDraft(next); setConfirmDelete(false) }
  const saveDraft = () => {
    if (!draft) return
    const title = draft.title.trim()
    const description = draft.description.trim()
    if (!title || !description) return
    const clean: Project = { ...draft, title, description, type: draft.type.trim(), focus: draft.focus.trim() || 'Projet' }
    const exists = rows.some((row) => row.number === clean.number)
    writeProjects(exists ? rows.map((row) => (row.number === clean.number ? clean : row)) : [...rows, clean])
    selectDraft(null)
  }
  const removeDraft = () => {
    if (!draft) return
    writeProjects(rows.filter((row) => row.number !== draft.number))
    selectDraft(null)
  }

  return <div className="space-y-8"><PageHeading eyebrow="02 / contenu" title="Projets" description="Les réalisations publiées sur le site public. Les modifications sont conservées localement dans ce navigateur." action={<AdminButton onClick={() => selectDraft({ number: nextNumber(rows), title: '', type: '', description: '', tags: [], focus: '' })}>Ajouter un projet <span>+</span></AdminButton>} /><div className="grid gap-6 xl:grid-cols-[1fr_24rem]"><section className="min-w-0 border border-white/10 bg-[#171B2B]"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5"><label className="flex flex-1 items-center gap-3 text-sm text-white/50"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un projet…" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30" /></label><span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35">{filtered.length} résultat(s)</span></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="border-b border-white/10 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35"><tr><th className="px-5 py-4">N°</th><th className="px-5 py-4">Projet</th><th className="px-5 py-4">Focus</th><th className="px-5 py-4">État</th><th className="px-5 py-4 text-right">Action</th></tr></thead><tbody className="divide-y divide-white/10">{filtered.length === 0 ? <tr><td colSpan={5} className="px-5 py-14 text-center text-sm leading-6 text-white/40">{search ? 'Aucun projet ne correspond à la recherche.' : <>Aucun projet publié pour l’instant.<br />Utilise « Ajouter un projet » pour publier la première réalisation.</>}</td></tr> : filtered.map((project) => <tr key={project.number} className="text-sm transition hover:bg-white/[0.03]"><td className="px-5 py-4 font-mono text-[#01E1AA]">{project.number}</td><td className="px-5 py-4"><strong className="block text-white">{project.title}</strong><span className="text-xs text-white/40">{project.type}</span></td><td className="px-5 py-4 text-white/60">{project.focus}</td><td className="px-5 py-4 text-xs font-bold uppercase tracking-[0.08em] text-[#01E1AA]">Publié</td><td className="px-5 py-4 text-right"><button type="button" onClick={() => selectDraft({ ...project, tags: [...project.tags] })} className="text-xs font-bold text-white/60 underline decoration-white/20 underline-offset-4 hover:text-[#01E1AA]">Modifier</button></td></tr>)}</tbody></table></div></section><aside className="border border-white/10 bg-[#171B2B] p-5 sm:p-6"><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#01E1AA]">{isEditing ? 'Édition locale' : draft ? 'Nouveau projet' : 'Éditeur local'}</p>{draft ? <div className="mt-6 space-y-5"><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Titre<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Nom du projet" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Type<input value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Produit · Web · Mobile…" /></label><div className="grid grid-cols-2 gap-4"><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Période<input value={draft.period ?? ''} onChange={(event) => setDraft({ ...draft, period: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="2026" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Badge<input value={draft.badge ?? ''} onChange={(event) => setDraft({ ...draft, badge: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="PROJET FULL-STACK…" /></label></div><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Client / contexte<input value={draft.focus} onChange={(event) => setDraft({ ...draft, focus: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Ce que ce projet démontre" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Résumé <span className="normal-case text-white/30">(carte galerie)</span><input value={draft.summary ?? ''} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Une phrase qui résume la réalisation" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Description <span className="normal-case text-white/30">(fiche détail)</span><textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={4} className="mt-2 w-full resize-y border-b border-white/20 bg-transparent pb-2 text-sm leading-6 text-white outline-none focus:border-[#01E1AA]" placeholder="Contexte, rôle, résultat — uniquement des faits vérifiables" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Technologies <span className="normal-case text-white/30">(séparées par des virgules)</span><input value={draft.tags.join(', ')} onChange={(event) => setDraft({ ...draft, tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="React, Node.js, PostgreSQL…" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Lien GitHub <span className="normal-case text-white/30">(optionnel)</span><input type="url" value={draft.githubUrl ?? ''} onChange={(event) => setDraft({ ...draft, githubUrl: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="https://github.com/…" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Animation <span className="normal-case text-white/30">(motif du Motion Studio — remplace la capture si choisi)</span><select value={draft.motif ?? ''} onChange={(event) => setDraft({ ...draft, motif: event.target.value || undefined })} className="mt-2 w-full border-b border-white/20 bg-[#171B2B] pb-2 text-sm text-white outline-none focus:border-[#01E1AA]"><option value="">Aucune — capture ou scène par défaut</option>{MOTIF_FAMILIES.map((family) => <optgroup key={family} label={family}>{domainMotifs.filter((motif) => motif.family === family).map((motif) => <option key={motif.id} value={motif.id}>{motif.name} — {motif.domain}</option>)}</optgroup>)}</select></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Image <span className="normal-case text-white/30">(chemin local, optionnel — sinon la scène 3D reste affichée)</span><input value={draft.image ?? ''} onChange={(event) => setDraft({ ...draft, image: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="/images/projects/revio.jpg" /></label><div className="flex flex-wrap items-center gap-3"><AdminButton onClick={saveDraft}>Enregistrer</AdminButton><AdminButton secondary onClick={() => selectDraft(null)}>Annuler</AdminButton>{isEditing && (confirmDelete ? <AdminButton secondary onClick={removeDraft}>Confirmer la suppression</AdminButton> : <button type="button" onClick={() => setConfirmDelete(true)} className="text-xs font-bold uppercase tracking-[0.1em] text-[#FF8A8A]/80 transition hover:text-[#FF8A8A]">Supprimer</button>)}</div><p className="text-[0.62rem] leading-5 text-white/35">Aucune donnée distante n’est simulée : le contenu est conservé dans le stockage local de ce navigateur et lu immédiatement par le site public.</p></div> : <p className="mt-6 text-sm leading-6 text-white/45">Sélectionne un projet dans le tableau pour le modifier, ou ajoute une nouvelle réalisation.</p>}</aside></div></div>
}

function ServicesPage() {
  const rows = useServices()
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState<Service | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isEditing = draft !== null && rows.some((row) => row.number === draft.number)
  const filtered = useMemo(() => rows.filter((service) => `${service.title} ${service.subtitle ?? ''} ${service.description} ${service.longDescription ?? ''} ${service.tags.join(' ')} ${service.deliverables.join(' ')}`.toLowerCase().includes(search.toLowerCase())), [rows, search])
  const selectDraft = (next: Service | null) => { setDraft(next); setConfirmDelete(false) }
  const saveDraft = () => {
    if (!draft) return
    const title = draft.title.trim()
    const description = draft.description.trim()
    if (!title || !description) return
    const clean: Service = {
      number: draft.number,
      title,
      subtitle: draft.subtitle?.trim() || undefined,
      description,
      longDescription: draft.longDescription?.trim() || undefined,
      tags: draft.tags.map((tag) => tag.trim()).filter(Boolean),
      details: draft.details.map((detail) => detail.trim()).filter(Boolean),
      deliverables: draft.deliverables.map((item) => item.trim()).filter(Boolean),
      technologies: draft.technologies?.map((tech) => ({ name: tech.name.trim(), role: tech.role.trim() })).filter((tech) => tech.name),
    }
    const exists = rows.some((row) => row.number === clean.number)
    writeServices(exists ? rows.map((row) => (row.number === clean.number ? clean : row)) : [...rows, clean])
    selectDraft(null)
  }
  const removeDraft = () => {
    if (!draft) return
    writeServices(rows.filter((row) => row.number !== draft.number))
    selectDraft(null)
  }

  return <div className="space-y-8"><PageHeading eyebrow="03 / contenu" title="Services" description="Les prestations publiées sur le site public, avec leurs détails et livrables. Les modifications sont conservées localement dans ce navigateur." action={<AdminButton onClick={() => selectDraft({ number: nextNumber(rows), title: '', subtitle: '', description: '', tags: [], details: [], deliverables: [] })}>Ajouter une prestation <span>+</span></AdminButton>} /><div className="grid gap-6 xl:grid-cols-[1fr_24rem]"><section className="min-w-0 border border-white/10 bg-[#171B2B]"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5"><label className="flex flex-1 items-center gap-3 text-sm text-white/50"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher une prestation…" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/30" /></label><span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35">{filtered.length} résultat(s)</span></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left"><thead className="border-b border-white/10 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-white/35"><tr><th className="px-5 py-4">N°</th><th className="px-5 py-4">Prestation</th><th className="px-5 py-4">Livrables</th><th className="px-5 py-4">État</th><th className="px-5 py-4 text-right">Action</th></tr></thead><tbody className="divide-y divide-white/10">{filtered.length === 0 ? <tr><td colSpan={5} className="px-5 py-14 text-center text-sm leading-6 text-white/40">{search ? 'Aucune prestation ne correspond à la recherche.' : <>Aucune prestation publiée pour l’instant.<br />Utilise « Ajouter une prestation » pour la rendre visible sur le site.</>}</td></tr> : filtered.map((service) => <tr key={service.number} className="text-sm transition hover:bg-white/[0.03]"><td className="px-5 py-4 font-mono text-[#8B5CF6]">{service.number}</td><td className="px-5 py-4"><strong className="block text-white">{service.title}</strong><span className="text-xs text-white/40">{service.subtitle || service.description.slice(0, 72)}</span></td><td className="px-5 py-4 text-white/60">{service.deliverables.length}</td><td className="px-5 py-4 text-xs font-bold uppercase tracking-[0.08em] text-[#01E1AA]">Publié</td><td className="px-5 py-4 text-right"><button type="button" onClick={() => selectDraft({ ...service, tags: [...service.tags], details: [...service.details], deliverables: [...service.deliverables] })} className="text-xs font-bold text-white/60 underline decoration-white/20 underline-offset-4 hover:text-[#01E1AA]">Modifier</button></td></tr>)}</tbody></table></div></section><aside className="border border-white/10 bg-[#171B2B] p-5 sm:p-6"><p className="font-mono text-[0.6rem] font-bold uppercase tracking-[0.14em] text-[#01E1AA]">{isEditing ? 'Édition locale' : draft ? 'Nouvelle prestation' : 'Éditeur local'}</p>{draft ? <div className="mt-6 space-y-5"><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Titre<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Développement Full-Stack" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Promesse courte<input value={draft.subtitle ?? ''} onChange={(event) => setDraft({ ...draft, subtitle: event.target.value })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Du besoin métier au produit en ligne" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Description<textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} rows={3} className="mt-2 w-full resize-y border-b border-white/20 bg-transparent pb-2 text-sm leading-6 text-white outline-none focus:border-[#01E1AA]" placeholder="Ce que la prestation couvre — uniquement des faits réels" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Description détaillée <span className="normal-case text-white/30">(ouverture de la prestation, optionnel)</span><textarea value={draft.longDescription ?? ''} onChange={(event) => setDraft({ ...draft, longDescription: event.target.value })} rows={4} className="mt-2 w-full resize-y border-b border-white/20 bg-transparent pb-2 text-sm leading-6 text-white outline-none focus:border-[#01E1AA]" placeholder="Paragraphe d’ouverture affiché à l’ouverture (longDescription)" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Technologies / tags <span className="normal-case text-white/30">(séparés par des virgules)</span><input value={draft.tags.join(', ')} onChange={(event) => setDraft({ ...draft, tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="React, Node.js, PostgreSQL…" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Ce qui est compris <span className="normal-case text-white/30">(une ligne = un point)</span><textarea value={draft.details.join('\n')} onChange={(event) => setDraft({ ...draft, details: event.target.value.split('\n') })} rows={5} className="mt-2 w-full resize-y border-b border-white/20 bg-transparent pb-2 text-sm leading-6 text-white outline-none focus:border-[#01E1AA]" placeholder={'Audit et cadrage\nArchitecture technique\nMise en ligne et suivi'} /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Livrables <span className="normal-case text-white/30">(séparés par des virgules)</span><input value={draft.deliverables.join(', ')} onChange={(event) => setDraft({ ...draft, deliverables: event.target.value.split(',').map((item) => item.trim()).filter(Boolean) })} className="mt-2 w-full border-b border-white/20 bg-transparent pb-2 text-sm text-white outline-none focus:border-[#01E1AA]" placeholder="Application déployée, Code source, Documentation…" /></label><label className="block text-xs font-bold uppercase tracking-[0.1em] text-white/45">Technologies <span className="normal-case text-white/30">(une par ligne : Nom — rôle)</span><textarea value={(draft.technologies ?? []).map((tech) => `${tech.name} — ${tech.role}`).join('\n')} onChange={(event) => setDraft({ ...draft, technologies: event.target.value.split('\n').map((line) => { const [name, ...rest] = line.split(/\s+—\s+|\s+-\s+/); const role = rest.join(' — ').trim(); return { name: (name ?? '').trim(), role } }).filter((tech) => tech.name) })} rows={5} className="mt-2 w-full resize-y border-b border-white/20 bg-transparent pb-2 text-sm leading-6 text-white outline-none focus:border-[#01E1AA]" placeholder={'React.js — Interface dynamique & composants réactifs\nNode.js — Moteur backend asynchrone'} /></label><div className="flex flex-wrap items-center gap-3"><AdminButton onClick={saveDraft}>Enregistrer</AdminButton><AdminButton secondary onClick={() => selectDraft(null)}>Annuler</AdminButton>{isEditing && (confirmDelete ? <AdminButton secondary onClick={removeDraft}>Confirmer la suppression</AdminButton> : <button type="button" onClick={() => setConfirmDelete(true)} className="text-xs font-bold uppercase tracking-[0.1em] text-[#FF8A8A]/80 transition hover:text-[#FF8A8A]">Supprimer</button>)}</div><p className="text-[0.62rem] leading-5 text-white/35">Aucune donnée fictive n’est ajoutée : seul ce que tu publies ici apparaît sur le site public.</p></div> : <p className="mt-6 text-sm leading-6 text-white/45">Sélectionne une prestation dans le tableau pour la modifier, ou ajoute la première.</p>}</aside></div></div>
}

function MessagesPage() {
  return <div className="space-y-8"><PageHeading eyebrow="04 / contenu" title="Messages" description="Boîte de réception prête à accueillir les messages du formulaire de contact." action={<AdminButton secondary onClick={() => window.location.href = `mailto:${footerContent.email}`}>Écrire un email</AdminButton>} /><section className="border border-white/10 bg-[#171B2B] p-10 text-center"><div className="mx-auto grid size-14 place-items-center border border-[#01E1AA]/50 text-[#01E1AA]">@</div><h2 className="mt-6 text-2xl font-black text-white">Aucun message synchronisé</h2><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/45">Le projet ne contient pas encore de source de messages connectée. Les demandes restent disponibles directement par email.</p><a className="mt-7 inline-flex border-b border-[#01E1AA] pb-1 text-xs font-bold uppercase tracking-[0.1em] text-[#01E1AA]" href={`mailto:${footerContent.email}`}>{footerContent.email} ↗</a></section></div>
}

function SkillsPage() {
  return <div className="space-y-8"><PageHeading eyebrow="05 / contenu" title="Compétences" description="Technologies et étapes de travail déjà présentes dans les données du portfolio." /><div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]"><section className="border border-white/10 bg-[#171B2B] p-5 sm:p-7"><h2 className="font-bold text-white">Technologies</h2><div className="mt-6 divide-y divide-white/10">{tools.map((tool, index) => <div key={tool} className="flex items-center justify-between gap-5 py-4"><span className="font-mono text-xs text-[#01E1AA]">0{index + 1}</span><strong className="flex-1 text-sm text-white">{tool}</strong><span className="h-1 w-24 bg-[#01E1AA]/20"><span className="block h-full w-full bg-[#01E1AA]" /></span></div>)}</div></section><section className="border border-white/10 bg-[#171B2B] p-5 sm:p-7"><h2 className="font-bold text-white">Méthode de travail</h2><div className="mt-6 divide-y divide-white/10">{workMethod.map((step) => <div key={step.number} className="py-5"><div className="flex items-center justify-between gap-5"><span className="font-mono text-xs text-[#8B5CF6]">{step.number}</span><strong className="flex-1 text-sm text-white">{step.title}</strong><span className="text-[0.58rem] uppercase tracking-[0.1em] text-white/35">documenté</span></div><p className="mt-3 pl-9 text-sm leading-6 text-white/45">{step.description}</p></div>)}</div></section></div></div>
}

function MediaPage() {
  const [copied, setCopied] = useState<string | null>(null)
  const copyPath = async (name: string) => { await navigator.clipboard?.writeText(`/images/${name}`); setCopied(name); window.setTimeout(() => setCopied(null), 1400) }
  const cv = useCv()
  const [cvError, setCvError] = useState<string | null>(null)
  const [cvBusy, setCvBusy] = useState(false)
  const [cvSaved, setCvSaved] = useState(false)
  const uploadCv = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setCvBusy(true)
    setCvError(null)
    try {
      const stored = await readCvFile(file)
      saveStoredCv(stored)
      setCvSaved(true)
      window.setTimeout(() => setCvSaved(false), 2400)
    } catch (error) {
      setCvError(error instanceof Error ? error.message : 'Chargement impossible.')
    } finally {
      setCvBusy(false)
    }
  }
  const cvDate = cv?.updatedAt ? new Date(cv.updatedAt) : null
  const cvDateLabel = cvDate && !Number.isNaN(cvDate.getTime()) ? cvDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : null
  return <div className="space-y-8"><PageHeading eyebrow="06 / contenu" title="Médias" description="Bibliothèque locale des photos fournies et utilisées par le portfolio." /><section className="border border-white/10 bg-[#171B2B] p-5 sm:p-7" aria-labelledby="admin-cv-title"><div className="flex flex-wrap items-start justify-between gap-6"><div className="max-w-2xl"><h2 id="admin-cv-title" className="font-bold text-white">CV (PDF)</h2><p className="mt-2 text-xs leading-6 text-white/45">Affiché sur la page Contact via le bouton « Consulter le CV (PDF) ». Le fichier est conservé localement sur cet appareil (localStorage, 3,5 Mo max) — visible sur ce navigateur uniquement. Pour le rendre public pour tous, dépose aussi le fichier dans <code className="text-[#01E1AA]">public/cv-jeerry.pdf</code> avant de publier.</p></div><label className={`inline-flex cursor-pointer items-center justify-center gap-2 border px-4 py-2.5 text-xs font-bold transition ${cvBusy ? 'border-white/10 text-white/35' : 'border-[#01E1AA] bg-[#01E1AA] text-[#0B0F1A] hover:bg-[#B9F4E2]'}`}>{cvBusy ? 'Chargement…' : cv ? 'Remplacer le PDF' : 'Charger un PDF'}<input type="file" accept="application/pdf,.pdf" className="hidden" onChange={uploadCv} disabled={cvBusy} /></label></div>{cv ? <div className="mt-6 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-5"><div><strong className="block text-sm text-white">{cv.name}</strong><small className="mt-1 block font-mono text-[0.6rem] text-white/40">{formatCvSize(cv.size)}{cvDateLabel ? ` — chargé le ${cvDateLabel}` : ''}</small></div><div className="flex flex-wrap items-center gap-4"><button type="button" onClick={() => openCv(cv)} className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#01E1AA] transition hover:underline">Voir</button><button type="button" onClick={clearStoredCv} className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#FF8A8A]/80 transition hover:text-[#FF8A8A]">Retirer</button></div></div> : <p className="mt-6 border-t border-white/10 pt-5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-white/35">Aucun CV chargé — le bouton reste masqué sur le site.</p>}{cvSaved && <p className="mt-4 text-xs font-bold text-[#01E1AA]">CV enregistré. Le bouton « Consulter le CV (PDF) » est visible sur /contact.</p>}{cvError && <p className="mt-4 text-xs font-bold text-[#FF8A8A]">{cvError}</p>}</section><div className="grid gap-px bg-white/10 sm:grid-cols-2 xl:grid-cols-4">{mediaItems.map((media) => <figure key={media.name} className="group bg-[#171B2B] p-3"><div className="aspect-[4/3] overflow-hidden bg-[#0C0D18]"><img src={media.src} alt={media.label} className="size-full object-cover grayscale-[0.15] transition duration-500 group-hover:scale-105 group-hover:grayscale-0" /></div><figcaption className="flex items-center justify-between gap-3 py-4"><div><strong className="block text-sm text-white">{media.label}</strong><span className="mt-1 block font-mono text-[0.55rem] text-white/35">{media.name}</span></div><button type="button" onClick={() => copyPath(media.name)} className="text-[0.58rem] font-bold uppercase tracking-[0.1em] text-[#01E1AA]">{copied === media.name ? 'Copié' : 'Chemin'}</button></figcaption></figure>)}</div></div>
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState(false)
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!String(data.get('email') || '').trim() || !String(data.get('password') || '').trim()) {
      setError(true)
      return
    }
    window.localStorage.setItem('jeerry.admin.session', 'active')
    onSuccess()
  }

  return <div className="grid min-h-screen place-items-center bg-[#0C0D18] px-6 text-[#F9F5F2]"><form onSubmit={handleSubmit} className="w-full max-w-md border border-white/10 bg-[#171B2B] p-7 sm:p-10"><p className="text-lg font-black tracking-[-0.06em]">JÉERRY<span className="text-[#01E1AA]">.DEV</span></p><p className="mt-10 font-mono text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">Administration / connexion</p><h1 className="mt-4 text-4xl font-black tracking-[-0.08em]">Ouvrir l’espace<br />de travail.</h1><p className="mt-5 text-sm leading-6 text-white/45">Cette session est locale au navigateur. Aucun compte distant n’est simulé.</p><label className="mt-10 block border-b border-white/20 pb-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white/45">Email<input required type="email" name="email" className="mt-3 block w-full bg-transparent text-base normal-case tracking-normal text-white outline-none" placeholder="vous@exemple.com" /></label><label className="mt-8 block border-b border-white/20 pb-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-white/45">Mot de passe<input required type="password" name="password" className="mt-3 block w-full bg-transparent text-base normal-case tracking-normal text-white outline-none" placeholder="••••••••" /></label>{error && <p className="mt-4 text-xs text-[#8B5CF6]">Renseigne les deux champs pour ouvrir la session locale.</p>}<button type="submit" className="mt-8 w-full bg-[#01E1AA] px-5 py-3 text-xs font-black uppercase tracking-[0.1em] text-[#0B0F1A]">Entrer dans l’administration ↗</button><a href="/" className="mt-6 block text-center text-xs text-white/45 transition hover:text-[#01E1AA]">← Retour au site public</a></form></div>
}

function SettingsPage() {
  const [motionEnabled, setMotionEnabled] = useState(() => window.localStorage.getItem('jeerry.motion') !== 'off')
  const toggleMotion = () => { const next = !motionEnabled; setMotionEnabled(next); window.localStorage.setItem('jeerry.motion', next ? 'on' : 'off') }
  return <div className="space-y-8"><PageHeading eyebrow="07 / système" title="Paramètres" description="Préférences locales de l’espace d’administration et repères de la direction visuelle." /><div className="max-w-3xl divide-y divide-white/10 border-y border-white/10"><div className="flex flex-wrap items-center justify-between gap-6 py-6"><div><h2 className="font-bold text-white">Animations</h2><p className="mt-2 text-sm text-white/45">Contrôle local pour les scènes et transitions du portfolio.</p></div><button type="button" onClick={toggleMotion} className={`border px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] ${motionEnabled ? 'border-[#01E1AA] text-[#01E1AA]' : 'border-white/20 text-white/45'}`} aria-pressed={motionEnabled}>{motionEnabled ? 'Activées' : 'Désactivées'}</button></div><div className="py-6"><h2 className="font-bold text-white">Palette active</h2><div className="mt-5 flex flex-wrap gap-5">{[['#01E1AA', 'primary'], ['#0B0F1A', 'text'], ['#F9F5F2', 'fond'], ['#8B5CF6', 'accent'], ['#FBBF24', 'signal']].map(([color, label]) => <div key={label} className="flex items-center gap-2 text-xs text-white/55"><span className="size-6 border border-white/20" style={{ backgroundColor: color }} />{label}</div>)}</div></div><div className="py-6"><h2 className="font-bold text-white">Stockage</h2><p className="mt-2 text-sm leading-6 text-white/45">Les éditions de projets et de services effectuées depuis cette interface sont conservées dans le stockage local du navigateur. Aucune donnée distante n’est simulée.</p></div></div></div>
}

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
