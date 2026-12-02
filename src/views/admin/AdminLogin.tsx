// Coupe depuis AdminView.tsx (étape 0) — comportement identique.
import { useState, type FormEvent } from 'react'

export default function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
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
