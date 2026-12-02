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
  thumb: string
  orb: string
}

export type FooterContent = {
  brand: string
  email: string
  cvHref: string
  phone: string
  linkedinHref: string
  linkedinLabel: string
  location: string
  status: string
  availability: string
  copyright: string
}

export type Service = {
  number: string
  title: string
  description: string
  tags: string[]
  details: string[]
  deliverables: string[]
}

/**
 * Services présentés comme des offres lisibles : un intitulé direct, une
 * promesse courte et des détails consultables au clic.
 */
export const services: Service[] = [
  {
    number: '01',
    title: 'Développement Full-Stack moderne',
    description: 'Conception d’applications web complètes, du frontend React/TypeScript aux APIs Node.js ou Laravel, avec une structure claire et évolutive.',
    tags: ['React', 'TypeScript', 'Node.js', 'Laravel', 'APIs REST'],
    details: ['Cadrage du besoin et découpage des fonctionnalités', 'Architecture frontend/backend et contrats d’API', 'Authentification, rôles et gestion des états', 'Interface responsive, accessible et maintenable', 'Tests, intégration et préparation au déploiement'],
    deliverables: ['Architecture du projet', 'Interface web', 'API REST', 'Base de données', 'Documentation de prise en main'],
  },
  {
    number: '02',
    title: 'Interfaces & expériences interactives',
    description: 'Interfaces responsive, animations utiles et expériences 3D qui donnent du relief au produit sans compliquer la navigation.',
    tags: ['React', 'Three.js', 'R3F', 'GSAP', 'Motion'],
    details: ['Direction d’interface et hiérarchie de contenu', 'Micro-interactions et transitions au service du parcours', 'Scène 3D lazy-loadée et adaptée aux performances', 'Fallback accessible lorsque la motion est réduite'],
    deliverables: ['Maquettes fonctionnelles', 'Interface responsive', 'Interactions', 'Scène 3D ou visualisation', 'Contrôle responsive'],
  },
  {
    number: '03',
    title: 'Architecture & bases de données',
    description: 'Modélisation fonctionnelle, architecture MVC et structuration des données SQL ou NoSQL pour construire des produits faciles à faire évoluer.',
    tags: ['MVC', 'PostgreSQL', 'MySQL', 'MongoDB', 'UML'],
    details: ['Analyse fonctionnelle et diagrammes UML', 'Choix d’une architecture modulaire et lisible', 'Modélisation relationnelle ou documentaire', 'Indexation, relations et contrats de données'],
    deliverables: ['Schéma d’architecture', 'Modèle de données', 'Diagrammes UML', 'Contrats d’API', 'Plan d’évolution'],
  },
  {
    number: '04',
    title: 'Déploiement & qualité',
    description: 'Environnements reproductibles, tests d’API et amélioration continue pour livrer avec davantage de confiance.',
    tags: ['Docker', 'Postman', 'Tests', 'Code review', 'Scrum'],
    details: ['Configuration d’environnements reproductibles', 'Tests des endpoints et des parcours critiques', 'Revue de code et documentation des décisions', 'Amélioration continue par itérations courtes'],
    deliverables: ['Configuration Docker', 'Collection Postman', 'Checklist qualité', 'Documentation technique', 'Rituel de suivi'],
  },
  {
    number: '05',
    title: 'Sécurité web applicative',
    description: 'Protection des parcours et des données selon les bonnes pratiques OWASP : XSS, CSRF, CSP, cookies sécurisés et contrôle d’accès.',
    tags: ['OWASP', 'CSP', 'SameSite', 'XSS', 'CSRF'],
    details: ['Identification des surfaces d’attaque prioritaires', 'Protection des formulaires et des sessions', 'Politique CSP et cookies sécurisés', 'Contrôle des entrées, permissions et erreurs exposées'],
    deliverables: ['Audit de sécurité ciblé', 'Recommandations OWASP', 'Headers de protection', 'Plan de correction', 'Checklist de validation'],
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
    title: 'Kivu',
    type: 'Finance · rendre visible',
    description: 'Une interface qui transforme des chiffres intimidants en décisions que l’on peut expliquer.',
    tags: ['React', 'Data viz', 'Design system'],
    focus: 'Focus · data',
    thumb: 'bg-[#B9F4E2]',
    orb: 'bg-[radial-gradient(circle_at_29%_23%,#FDFBF7,#01E1AA_45%,#29AFA0_86%)] shadow-[0_14px_30px_rgba(54,114,117,0.19),inset_-13px_-11px_24px_rgba(40,106,111,0.18)]',
  },
  {
    number: '02',
    title: 'Lumen',
    type: 'Commerce · donner envie',
    description: 'Un catalogue calme et tactile où chaque objet trouve sa place, sans bruit autour.',
    tags: ['Next.js', 'WebGL', 'Commerce'],
    focus: 'Focus · WebGL',
    thumb: 'bg-[#FDFBF7]',
    orb: 'bg-[radial-gradient(circle_at_29%_23%,#FDFBF7,#8B5CF6_45%,#8B5CF6_86%)] shadow-[0_14px_30px_rgba(168,80,109,0.18),inset_-13px_-11px_24px_rgba(136,55,86,0.17)]',
  },
  {
    number: '03',
    title: 'Shift',
    type: 'Collaboration · faire avancer',
    description: 'Un outil dense rendu simple par une architecture qui respecte le rythme de ses utilisateurs.',
    tags: ['TypeScript', 'UX', 'API'],
    focus: 'Focus · API',
    thumb: 'bg-[#FDFBF7]',
    orb: 'bg-[radial-gradient(circle_at_29%_23%,#FDFBF7,#FBBF24_45%,#FBBF24_86%)] shadow-[0_14px_30px_rgba(166,128,41,0.16),inset_-13px_-11px_24px_rgba(132,96,26,0.16)]',
  },
  {
    number: '04',
    title: 'Mwezi',
    type: 'Culture · transmettre',
    description: 'Une bibliothèque vivante qui relie les histoires, les personnes et les gestes qui restent.',
    tags: ['React', 'CMS', 'Motion'],
    focus: 'Focus · CMS',
    thumb: 'bg-[#FDFBF7]',
    orb: 'bg-[radial-gradient(circle_at_29%_23%,#FDFBF7,#8B5CF6_45%,#8B5CF6_86%)] shadow-[0_14px_30px_rgba(112,78,150,0.18),inset_-13px_-11px_24px_rgba(79,48,110,0.16)]',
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
  brand: 'JÉERRY.DEV',
  email: 'nfilsthand@gmail.com',
  cvHref: '/cv-jeerry.pdf',
  phone: '+242 06 988 04 65',
  linkedinHref: 'https://www.linkedin.com/',
  linkedinLabel: 'Profil LinkedIn',
  location: 'Brazzaville / Congo',
  status: "En recherche active d’un emploi (CDI / CDD)",
  availability: 'Également ouvert aux missions Freelance.',
  copyright: '©2026 Jéerry Ndombi. TOUS DROITS RÉSERVÉS',
}
