// Coupe depuis AdminView.tsx (étape 0) — comportement identique.
import { footerContent } from '../../models/portfolio'
import { AdminButton, PageHeading } from './shared'

export default function MessagesPage() {
  return <div className="space-y-8"><PageHeading eyebrow="04 / contenu" title="Messages" description="Boîte de réception prête à accueillir les messages du formulaire de contact." action={<AdminButton secondary onClick={() => window.location.href = `mailto:${footerContent.email}`}>Écrire un email</AdminButton>} /><section className="border border-white/10 bg-[#171B2B] p-10 text-center"><div className="mx-auto grid size-14 place-items-center border border-[#01E1AA]/50 text-[#01E1AA]">@</div><h2 className="mt-6 text-2xl font-black text-white">Aucun message synchronisé</h2><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/45">Le projet ne contient pas encore de source de messages connectée. Les demandes restent disponibles directement par email.</p><a className="mt-7 inline-flex border-b border-[#01E1AA] pb-1 text-xs font-bold uppercase tracking-[0.1em] text-[#01E1AA]" href={`mailto:${footerContent.email}`}>{footerContent.email} ↗</a></section></div>
}
