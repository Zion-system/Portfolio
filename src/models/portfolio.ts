/**
 * Modèle de données du portfolio.
 *
 * Cette couche ne contient aucune logique d'affichage : elle centralise les
 * projets, les liens de navigation et les informations éditoriales du profil.
 * Pour faire évoluer le site, il suffit d'abord de modifier ces données.
 */
export type Project = {
  number: string
  title: string
  type: string
  description: string
  tags: string[]
  focus: string
}

export type FooterContent = {
  email: string
  phone: string
  location: string
  status: string
  copyright: string
}

export type Service = {
  number: string
  title: string
  /** Promesse courte affichée sous le titre (type « subtitle » de servicesData). */
  subtitle?: string
  description: string
  tags: string[]
  details: string[]
  deliverables: string[]
}

/**
 * Services publiés sur le site public.
 *
 * Aucune prestation n’est préremplie : la collection est volontairement
 * vide (aucune donnée fictive). L’espace d’administration alimente le
 * stockage local, et le pont `models/localContent.ts` publie le contenu.
 */
export const services: Service[] = []

/**
 * Navigation courte : elle suit le parcours de lecture et garde les preuves
 * professionnelles accessibles sans multiplier les pages.
 */
export const navigation = [
  { label: 'Accueil', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Projets', href: '/projets' },
  { label: 'À propos', href: '/a-propos' },
  { label: 'Contact', href: '/contact' },
]

export const projects: Project[] = []

export type MethodIcon = 'search' | 'layout' | 'code' | 'check'

export type MethodStep = {
  number: string
  title: string
  description: string
  icon: MethodIcon
  featured?: boolean
}

/**
 * Étapes de travail affichées dans la section « Ma méthode de travail ».
 * Cette collection permet de modifier l'ordre ou le contenu sans toucher à la vue.
 */
export const workMethod: MethodStep[] = [
  {
    number: '01',
    title: 'Analyser',
    description: 'Comprendre le besoin, cartographier les parcours et formaliser les règles métier avec UML.',
    icon: 'search',
  },
  {
    number: '02',
    title: 'Conception',
    description: 'Choisir l’architecture MVC, structurer les bases SQL ou NoSQL et définir des APIs REST cohérentes.',
    icon: 'layout',
    featured: true,
  },
  {
    number: '03',
    title: 'Développement',
    description: 'Construire une expérience Full-Stack propre avec React, Node.js ou Laravel, en appliquant les protections OWASP.',
    icon: 'code',
  },
  {
    number: '04',
    title: 'Amélioration',
    description: 'Tester avec Postman, conteneuriser avec Docker, relire le code et avancer par cycles agiles.',
    icon: 'check',
  },
]

export const tools = ['React', 'TypeScript', 'Three.js', 'Node.js', 'Figma', 'PostgreSQL']

/**
 * Contenu du footer adapté à l'identité de Jéerry et à la localisation
 * visible dans la référence fournie. Le CV pourra être ajouté dans public.
 */
export const footerContent: FooterContent = {
  email: 'nfilsthand@gmail.com',
  phone: '+242 06 988 04 65',
  location: 'Brazzaville / Congo',
  status: "En recherche active d’un emploi (CDI / CDD)",
  copyright: '©2026 Jéerry Ndombi. TOUS DROITS RÉSERVÉS',
}
