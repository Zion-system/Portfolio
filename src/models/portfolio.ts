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
  /** Accroche courte affichée sur les cartes (projectsList.summary). */
  summary?: string
  /** Description longue affichée sur la fiche détail (projectsList.description). */
  description: string
  tags: string[]
  focus: string
  /** Année / période de la réalisation (projectsList.period). */
  period?: string
  /** Lien public vers le code (projectsList.githubUrl). */
  githubUrl?: string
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
export const services: Service[] = [
  {
    number: '01',
    title: 'Développement d’applications web Full-Stack',
    subtitle: 'Du besoin métier au produit en ligne',
    description: 'Conception et développement complet d’applications web : analyse du besoin avec UML, architecture MVC, APIs REST sécurisées selon OWASP, interfaces React performantes, conteneurisation Docker et tests API avec Postman.',
    tags: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
    details: [
      'Analyse et spécifications avec UML',
      'Architecture MVC & bases SQL / NoSQL',
      'APIs REST Node.js ou Laravel',
      'Sécurité intégrée selon OWASP',
      'Conteneurisation Docker',
      'Tests API avec Postman',
    ],
    deliverables: ['Application déployée', 'Code source', 'Documentation technique'],
  },
  {
    number: '02',
    title: 'Interfaces & expériences 3D',
    subtitle: 'WebGL léger, design et performance',
    description: 'Interfaces modernes et expériences interactives — portfolios, sites vitrines et outils métier — avec des scènes WebGL légères en Three.js, des animations soignées et une attention stricte à la performance et à l’accessibilité.',
    tags: ['React', 'TypeScript', 'Three.js', 'Figma'],
    details: [
      'Direction artistique et design d’interface',
      'React + Three.js / React Three Fiber',
      'Animations Framer Motion & GSAP',
      'Accessibilité et reduced-motion',
      'Optimisation des performances',
    ],
    deliverables: ['Interface responsive', 'Composants réutilisables', 'Build de production optimisé'],
  },
]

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

export const projects: Project[] = [
  {
    number: '01',
    title: 'JÉERRY.DEV',
    type: 'Produit · Web',
    summary: 'Portfolio professionnel développé de bout en bout — accueil WebGL immersif, navigation multi-pages et espace d’administration local.',
    description: 'Ce portfolio que tu parcours est développé en React, TypeScript et Vite : accueil immersif en constellation 3D (Three.js / React Three Fiber), routes publiques dédiées, transitions Framer Motion et espace d’administration 100 % local, sans backend simulé. Le code est public sur GitHub (dépôt Zion-System/Portfolio).',
    tags: ['React', 'TypeScript', 'Vite', 'Three.js', 'Framer Motion'],
    focus: 'Conception & Full-Stack',
    period: '2026',
    githubUrl: 'https://github.com/Zion-System/Portfolio',
  },
  {
    number: '02',
    title: 'Exemple illustratif',
    type: 'Exemple · Web',
    summary: 'Modèle de fiche de réalisation — contexte, démarche, résultat — à remplacer par la prochaine réalisation réelle.',
    description: 'Fiche exemple au format exact des réalisations publiées ici : une réalisation réelle s’y présenterait avec son contexte, la démarche suivie et le résultat obtenu. Cette fiche volontairement générique est affichée pour illustrer le format ; aucun client, résultat ni métrique n’y est inventé.',
    tags: ['React', 'Node.js', 'PostgreSQL'],
    focus: 'Format de fiche — exemple',
    period: '2026',
  },
]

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
