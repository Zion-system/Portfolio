// Coupe depuis AdminView.tsx (étape 0) — comportement identique.
import { useState, type ChangeEvent } from 'react'
import { clearStoredCv, formatCvSize, openCv, readCvFile, saveStoredCv, useCv } from '../../models/cvContent'
import { mediaItems, PageHeading } from './shared'

export default function MediaPage() {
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
