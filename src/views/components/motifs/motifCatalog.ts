/**
 * Registre du Motion Studio (/studio) — une fiche par domaine.
 * Les descriptions décrivent CE QUE LA SCÈNE RACONTE, pas un faux client :
 * ce sont des archétypes internes, destinés à être branchés progressivement
 * dans l'app (accroches, services, projets). Rien ici n'est une donnée réelle
 * de réalisation.
 */
import type { ComponentType } from 'react'
import {
  ApiMotif, DatavizMotif, DatabaseMotif, DevopsMotif, EducationMotif, EcommerceMotif,
  EsportsMotif, FinanceMotif, ImmobilierMotif, JeuxMotif, LogistiqueMotif,
  MediasMotif, MobileMotif, MunicipalMotif, PaiementMotif, PortfolioMotif, RestaurationMotif,
  RhMotif, SaasMotif, SanteMotif, SecuriteMotif, type MotifProps,
} from './motifs'

export type MotifFamily =
  | 'Produit & Web'
  | 'Données & Fintech'
  | 'Métier & Opérations'
  | 'Personnes & Expériences'
  | 'Médias & Sport'
  | 'Tech & Infrastructure'

export type DomainMotif = {
  id: string
  name: string
  domain: string
  family: MotifFamily
  /** Ce que la scène raconte en une phrase. */
  description: string
  /** Stack typique du domaine (informatif). */
  tech: string[]
  component: ComponentType<MotifProps>
}

export const MOTIF_FAMILIES: MotifFamily[] = [
  'Produit & Web',
  'Données & Fintech',
  'Métier & Opérations',
  'Personnes & Expériences',
  'Médias & Sport',
  'Tech & Infrastructure',
]

export const domainMotifs: DomainMotif[] = [
  {
    id: 'saas', name: 'Courbe vivante', domain: 'SaaS & Dashboards', family: 'Produit & Web',
    description: 'La courbe d’activité se trace et ses points s’animent : le produit respire, la donnée suit.',
    tech: ['React', 'TypeScript', 'Recharts', 'WebSocket'],
    component: SaasMotif,
  },
  {
    id: 'portfolio', name: 'Constellation', domain: 'Portfolio & Créatif', family: 'Produit & Web',
    description: 'Un corps central et ses satellites en orbite : l’identité en mouvement, signature du site.',
    tech: ['Three.js', 'R3F', 'Framer Motion'],
    component: PortfolioMotif,
  },
  {
    id: 'ecommerce', name: 'Panier validé', domain: 'E-commerce & Retail', family: 'Produit & Web',
    description: 'Le panier se remplit et la commande se confirme par un check : le parcours d’achat bouclé.',
    tech: ['React', 'Stripe', 'Tailwind CSS'],
    component: EcommerceMotif,
  },
  {
    id: 'mobile', name: 'Application qui se monte', domain: 'Application mobile & PWA', family: 'Produit & Web',
    description: 'Les écrans d’un téléphone s’assemblent un à un : la maquette devient produit.',
    tech: ['React Native', 'PWA', 'Vite'],
    component: MobileMotif,
  },
  {
    id: 'finance', name: 'Bougies & ledger', domain: 'Finance & Fintech', family: 'Données & Fintech',
    description: 'Les bougies montent et descendent : les marchés en compression, lisibles en un coup d’œil.',
    tech: ['React', 'D3.js', 'WebSocket'],
    component: FinanceMotif,
  },
  {
    id: 'dataviz', name: 'Barres & anneau', domain: 'Données & BI', family: 'Données & Fintech',
    description: 'Les barres oscillent et l’anneau balaie : la mesure en continu, jamais figée.',
    tech: ['D3.js', 'ECharts', 'PostgreSQL'],
    component: DatavizMotif,
  },
  {
    id: 'paiement', name: 'Paiement autorisé', domain: 'Paiement & Transactions', family: 'Données & Fintech',
    description: 'Une impulsion part de la carte et aboutit au check : la transaction aboutie, sans ambiguïté.',
    tech: ['Stripe', 'REST', 'PCI-DSS'],
    component: PaiementMotif,
  },
  {
    id: 'logistique', name: 'Tournée tracée', domain: 'Logistique & Transport', family: 'Métier & Opérations',
    description: 'Le colis suit la route : départ, destination et étapes intermédiaires en mouvement.',
    tech: ['Node.js', 'Express', 'PostGIS', 'MapLibre'],
    component: LogistiqueMotif,
  },
  {
    id: 'municipal', name: 'Créneau réservé', domain: 'Municipal & Services publics', family: 'Métier & Opérations',
    description: 'Une grille de créneaux où la case se valide : le guichet passe en ligne, sans file.',
    tech: ['Node.js', 'PostgreSQL', 'EJS'],
    component: MunicipalMotif,
  },
  {
    id: 'immobilier', name: 'Façade habitée', domain: 'Immobilier & Patrimoine', family: 'Métier & Opérations',
    description: 'Les fenêtres s’allument une à une : le bien prend vie avant la visite.',
    tech: ['React', 'MapLibre', 'CMS'],
    component: ImmobilierMotif,
  },
  {
    id: 'restauration', name: 'Tap NFC & étoiles', domain: 'Restauration & NFC', family: 'Personnes & Expériences',
    description: 'La carte approche, les ondes partent, les étoiles se remplissent : l’avis client en 5 secondes.',
    tech: ['Laravel', 'NFC', 'MySQL', 'Sanctum'],
    component: RestaurationMotif,
  },
  {
    id: 'sante', name: 'Ligne ECG', domain: 'Santé & Bien-être', family: 'Personnes & Expériences',
    description: 'Le tracé cardiaque se dessine en boucle : le vivant, signé et suivi.',
    tech: ['React', 'Chart.js', 'HL7 FHIR'],
    component: SanteMotif,
  },
  {
    id: 'education', name: 'Parcours jalonné', domain: 'Éducation & E-learning', family: 'Personnes & Expériences',
    description: 'Les jalons s’allument le long du chemin : la progression pédagogique, étape par étape.',
    tech: ['React', 'Node.js', 'MongoDB'],
    component: EducationMotif,
  },
  {
    id: 'rh', name: 'Kanban candidatures', domain: 'RH & Recrutement', family: 'Personnes & Expériences',
    description: 'La carte avance de « à trier » vers « retenu » : le pipeline recrutement qui s’écoule.',
    tech: ['React', 'Laravel', 'Kanban', 'REST'],
    component: RhMotif,
  },
  {
    id: 'esports', name: 'Bracket de tournoi', domain: 'Sport & E-sports', family: 'Médias & Sport',
    description: 'L’arbre du tournoi avance tour après tour jusqu’au trophée : la compétition en direct.',
    tech: ['Laravel', 'Blade', 'MySQL', 'Tailwind'],
    component: EsportsMotif,
  },
  {
    id: 'medias', name: 'Onde & lecture', domain: 'Médias & Streaming', family: 'Médias & Sport',
    description: 'La forme d’onde pulse : le contenu en cours de diffusion, sans un mot.',
    tech: ['React', 'FFmpeg', 'HLS'],
    component: MediasMotif,
  },
  {
    id: 'jeux', name: 'Réflexe millimétré', domain: 'Jeux & Réactivité', family: 'Médias & Sport',
    description: 'La cible pulse et le balayage tourne : la mesure de latence haute précision.',
    tech: ['JavaScript', 'DOM API', 'performance.now()'],
    component: JeuxMotif,
  },
  {
    id: 'devops', name: 'Conteneurs au vert', domain: 'DevOps & Conteneurs', family: 'Tech & Infrastructure',
    description: 'web, api, db démarrent en séquence et passent au vert : la stack qui monte proprement.',
    tech: ['Docker', 'Compose', 'GitHub Actions', 'Nginx'],
    component: DevopsMotif,
  },
  {
    id: 'securite', name: 'Bouclier OWASP', domain: 'Sécurité & OWASP', family: 'Tech & Infrastructure',
    description: 'Les attaques arrivent de la gauche et rebondissent sur le bouclier : rien ne passe.',
    tech: ['OWASP', 'CSP', 'Laravel', 'Sanctum'],
    component: SecuriteMotif,
  },
  {
    id: 'api', name: 'Requête → réponse', domain: 'API & Backend', family: 'Tech & Infrastructure',
    description: 'La requête part, le serveur répond, l’échange boucle : le contrat REST en mouvement.',
    tech: ['Node.js', 'Express', 'OpenAPI', 'REST'],
    component: ApiMotif,
  },
  {
    id: 'database', name: 'Écriture & index', domain: 'Bases de données', family: 'Tech & Infrastructure',
    description: 'Les lignes s’écrivent et la loupe les balaie : stockage et lecture, au bon index.',
    tech: ['MongoDB', 'PostgreSQL', 'MySQL', 'UML'],
    component: DatabaseMotif,
  },
]

export const motifCount = domainMotifs.length

/** Recherche un motif par identifiant (sélecteur admin, rendu public). */
export const motifById = (id?: string) => (id ? domainMotifs.find((motif) => motif.id === id) : undefined)
