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
  /** Étiquette mise en avant de la réalisation (projectsList.badge). */
  badge?: string
  /** Chemin local de la capture du projet (projectsList.image). */
  image?: string
}

export type FooterContent = {
  email: string
  phone: string
  location: string
  status: string
  copyright: string
}

export type ServiceTechnology = {
  name: string
  /** Rôle de la technologie, comme dans servicesData.technologies[].role. */
  role: string
}

export type Service = {
  number: string
  title: string
  /** Promesse courte affichée sous le titre (type « subtitle » de servicesData). */
  subtitle?: string
  description: string
  /** Paragraphe étendu affiché à l’ouverture (type « longDescription »). */
  longDescription?: string
  tags: string[]
  details: string[]
  deliverables: string[]
  /** Technologies mobilisées avec leur rôle (servicesData.technologies). */
  technologies?: ServiceTechnology[]
}

/**
 * Services publiés sur le site public.
 *
 * Structure et contenus repris à l’identique de `servicesData` du portfolio
 * de référence (Mohamed Amine Teljaoui, src/data/portfolioData.js) — tels
 * quels, jamais inventés ici — comme base éditable : chaque prestation se
 * remplace depuis l’espace d’administration (/admin → Services).
 */
export const services: Service[] = [
  {
    number: '001',
    title: 'DÉVELOPPEMENT FULL-STACK MERN',
    subtitle: 'Applications web end-to-end ultra-réactives & scalables',
    description: 'Conception complète d’applications web modernes associant la puissance asynchrone de Node.js / Express, la flexibilité NoSQL de MongoDB et l’interactivité dynamique de React.js.',
    longDescription: 'Je conçois et déploie des architectures MERN modulaires et scalables prêtes pour la production. Chaque composant est optimisé : gestion d’état centralisée côté client, routage performant, API RESTful sécurisée avec middlewares de validation, et schémas NoSQL Mongoose pensés pour les performances de lecture/écriture.',
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'Docker'],
    details: [
      'Application Single Page (SPA) ultra-rapide avec React.js',
      'API RESTful modulaire et haute disponibilité sous Node.js & Express',
      'Schémas NoSQL MongoDB avec validation de schéma et indexation',
      'Authentification robuste par JWT et cookies SameSite sécurisés',
      'Architecture Clean Code découplée et documentée',
    ],
    deliverables: [],
    technologies: [
      { name: 'React.js', role: 'Interface utilisateur dynamique & composants réactifs' },
      { name: 'Node.js', role: 'Moteur d’exécution backend asynchrone haute performance' },
      { name: 'Express.js', role: 'Framework API REST & chaîne de middlewares' },
      { name: 'MongoDB', role: 'Base de données NoSQL scalable & agrégations' },
      { name: 'Docker', role: 'Conteneurisation de la stack MERN' },
    ],
  },
  {
    number: '002',
    title: 'DEVOPS, DOCKER & CONTENEURISATION',
    subtitle: 'Environnements isolés, reproductibles et déploiements fiables',
    description: 'Conteneurisation complète de vos architectures multi-services avec Docker & Docker Compose pour des déploiements fluides, sans friction et strictement reproductibles.',
    longDescription: 'Éliminez définitivement les écarts entre les environnements de développement et de production. Élaboration de Dockerfiles multi-stage ultra-légers, orchestration de microservices (frontend React, API Node/Laravel, bases MongoDB/PostgreSQL) avec Docker Compose et mise en place de flux d’automatisation Git.',
    tags: ['Docker', 'Docker Compose', 'DevOps', 'Git', 'GitHub Actions', 'Linux'],
    details: [
      'Dockerfiles optimisés en multi-stage build pour des images minimales',
      'Orchestration multi-conteneurs avec Docker Compose',
      'Isolation des réseaux virtuels et volumes persistants pour les bases',
      'Gestion sécurisée des variables d’environnement (.env)',
      'Configuration de reverse-proxy Nginx et certificats SSL',
    ],
    deliverables: [],
    technologies: [
      { name: 'Docker', role: 'Conteneurisation et standardisation d’environnements' },
      { name: 'Git', role: 'Gestion de versions & automatisation' },
      { name: 'Node.js', role: 'Applications serveur conteneurisées' },
      { name: 'MongoDB', role: 'Stockage persistant isolé en conteneur' },
    ],
  },
  {
    number: '003',
    title: 'BASES DE DONNÉES MONGODB & SQL',
    subtitle: 'Architecture NoSQL MongoDB, PostgreSQL & Modélisation UML',
    description: 'Conception, modélisation relationnelle et NoSQL optimisée. Structuration des collections MongoDB, requêtes PostgreSQL complexes, indexation et diagrammes UML.',
    longDescription: 'La fiabilité d’une plateforme repose sur la modélisation de ses données. J’élabore des schémas NoSQL performants avec MongoDB adaptés aux gros volumes et flux temps réel, ainsi que des schémas relationnels normalisés en 3NF sous PostgreSQL et MySQL. Chaque base est étayée par une modélisation UML rigoureuse (DC & DCU).',
    tags: ['MongoDB NoSQL', 'PostgreSQL', 'SQL / MySQL', 'Modélisation UML', 'Indexation'],
    details: [
      'Modélisation de collections NoSQL et pipelines d’agrégation MongoDB',
      'Schémas relationnels normalisés (3NF) sous PostgreSQL & MySQL',
      'Diagrammes de classes UML et cas d’utilisation (DC & DCU)',
      'Stratégies d’indexation pour réduire la latence des requêtes',
      'Sécurité des accès, intégrité référentielle et transactions ACID',
    ],
    deliverables: [],
    technologies: [
      { name: 'MongoDB', role: 'Base de données NoSQL documents & haute scalabilité' },
      { name: 'PostgreSQL', role: 'SGBD relationnel avancé & intégrité stricte' },
      { name: 'Node.js', role: 'Connecteurs ODM Mongoose & requêtage asynchrone' },
      { name: 'Docker', role: 'Déploiement de bases isolées en conteneurs' },
    ],
  },
  {
    number: '004',
    title: 'BACKEND & ARCHITECTURE LARAVEL',
    subtitle: 'APIs RESTful sécurisées, architecture MVC & Laravel Sanctum',
    description: 'Développement d’applications et d’APIs d’entreprise robustes avec PHP 8 et Laravel. Architecture MVC rigoureuse, contrôle d’accès basé sur les rôles et authentification Sanctum.',
    longDescription: 'Conception de backends structurés et extensibles avec le framework PHP le plus éprouvé de l’industrie. Création d’APIs RESTful documentées, intégration de middlewares personnalisés, validation stricte des requêtes entrantes avec Form Requests et modélisation relationnelle avec Eloquent ORM.',
    tags: ['Laravel', 'PHP 8', 'Sanctum Auth', 'MySQL', 'Architecture MVC', 'SOLID'],
    details: [
      'Architecture logicielle MVC stricte respectant les principes SOLID',
      'APIs RESTful sécurisées avec authentification Laravel Sanctum',
      'Gestion des rôles et permissions (RBAC) via Policies et Gates',
      'Contrôle et validation stricte des formulaires et requêtes',
      'Tests d’API complets avec Postman',
    ],
    deliverables: [],
    technologies: [
      { name: 'Laravel', role: 'Framework backend PHP d’entreprise' },
      { name: 'PHP 8', role: 'Langage backend moderne typé' },
      { name: 'PostgreSQL', role: 'Base de données relationnelle robuste' },
      { name: 'Docker', role: 'Environnement d’exécution isolé' },
    ],
  },
  {
    number: '005',
    title: 'SÉCURITÉ WEB APPLICATIVE (OWASP)',
    subtitle: 'Protection préventive contre les vulnérabilités XSS, CSRF & injections',
    description: 'Audit et blindage de vos applications web selon les standards OWASP. Mise en place de Content Security Policy (CSP), cookies SameSite sécurisés et validation des flux entrants.',
    longDescription: 'La sécurité n’est pas une couche optionnelle ajoutée après coup, mais un principe d’ingénierie intégré dès la première ligne de code. J’implémente des défenses actives contre l’altération de sessions, l’injection de scripts (XSS), la falsification de requêtes (CSRF) et les fuites d’en-têtes HTTP sensibles.',
    tags: ['OWASP Top 10', 'Atténuation XSS', 'Tokens CSRF', 'CSP Headers', 'SameSite'],
    details: [
      'Atténuation systématique des vulnérabilités Cross-Site Scripting (XSS)',
      'Protection anti-CSRF avec synchronisation et rotation des tokens',
      'En-têtes HTTP sécurisés (Content-Security-Policy, HSTS, X-Frame-Options)',
      'Gestion de sessions avec cookies HttpOnly, Secure & SameSite=Strict',
      'Sanitisation et filtrage strict des données entrantes',
    ],
    deliverables: [],
    technologies: [
      { name: 'Node.js', role: 'Middlewares Helmet, validation & rate-limiting' },
      { name: 'Express.js', role: 'Sécurisation de la chaîne de routage HTTP' },
      { name: 'MongoDB', role: 'Protection contre les injections NoSQL' },
      { name: 'Laravel', role: 'Protections CSRF & XSS natives du framework' },
    ],
  },
  {
    number: '006',
    title: 'INTERFACES REACT, VUE & DESIGN SYSTEMS',
    subtitle: 'Expériences utilisateur immersives, fluides et pixel-perfect',
    description: 'Création d’interfaces web ultra-dynamiques avec React.js, Tailwind CSS et Vue.js. Micro-interactions fluides, responsive design absolu et stockage local via l’API Web Storage.',
    longDescription: 'Développement d’interfaces visuellement percutantes inspirées des standards éditoriaux internationaux. Accessibilité soignée, animations 60 FPS fluides, composants atomiques réutilisables et persistance d’état côté client avec l’API Web Storage (localStorage / sessionStorage).',
    tags: ['Tailwind CSS', 'Vue.js', 'Bootstrap', 'Web Storage API', 'Responsive UI'],
    details: [
      'Intégration d’interfaces pixel-perfect sur-mesure',
      'Design systems modulaires et réutilisables avec Tailwind CSS',
      'Animations interactives fluides 60 FPS',
      'Persistance d’état côté client via l’API Web Storage',
      'Ergonomie responsive irréprochable sur mobile, tablette et desktop',
    ],
    deliverables: [],
    technologies: [
      { name: 'React.js', role: 'Composants d’interface réactifs & hooks' },
      { name: 'Tailwind CSS', role: 'Stylisation utilitaire moderne & design system' },
      { name: 'Vue.js', role: 'Interfaces modulaires réactives' },
      { name: 'JavaScript ES6+', role: 'Logique frontend moderne & API Web Storage' },
    ],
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
    image: '/images/projects/jeerry-dev.jpg',
    type: 'Produit · Web',
    summary: 'Portfolio professionnel développé de bout en bout — accueil WebGL immersif, navigation multi-pages et espace d’administration local.',
    description: 'Ce portfolio que tu parcours est développé en React, TypeScript et Vite : accueil immersif en constellation 3D (Three.js / React Three Fiber), routes publiques dédiées, transitions Framer Motion et espace d’administration 100 % local, sans backend simulé. Le code est public sur GitHub (dépôt Zion-System/Portfolio).',
    tags: ['React', 'TypeScript', 'Vite', 'Three.js', 'Framer Motion'],
    focus: 'Conception & Full-Stack',
    period: '2026',
    githubUrl: 'https://github.com/Zion-System/Portfolio',
    badge: 'PROJET FULL-STACK',
  },
  {
    number: '02',
    title: 'REVIO',
    image: '/images/projects/revio.jpg',
    type: 'Web & NFC',
    summary: 'Plateforme web de collecte d’avis clients en direct pour restaurants via cartes NFC. API REST sécurisée sous Laravel Sanctum et dashboard analytique temps réel React.',
    description: 'Conception et développement complet de la plateforme web Revio, une solution de collecte d’avis clients pour restaurants via cartes NFC. J’ai développé et sécurisé l’API REST avec Laravel et Sanctum, modélisé la base de données relationnelle sous MySQL, et réalisé l’interface utilisateur interactive sous React, intégrant un tableau de bord de gestion pour les restaurateurs (suivi analytique, système d’alertes et modération des avis).',
    tags: ['Laravel', 'React.js', 'Sanctum', 'MySQL', 'NFC', 'Tailwind CSS'],
    focus: 'Solution SaaS & NFC',
    period: '2026',
    githubUrl: 'https://github.com/MoAmiine',
    badge: 'PROJET FULL-STACK',
  },
  {
    number: '03',
    title: 'MUNISPORT',
    image: '/images/projects/munisport.jpg',
    type: 'Portail Municipal',
    summary: 'Portail complet de réservation sportive municipale avec moteur de calcul tarifaire automatisé (Pass’Sport) et gestion des créneaux en temps réel.',
    description: 'Développement d’un portail complet pour la ville, les associations et les citoyens : catalogue d’activités avec filtres avancés, calcul tarifaire automatisé (Pass’Sport, quotient familial, dégressivité), gestion des créneaux en temps réel et notifications de repêchage en file d’attente.',
    tags: ['Node.js', 'PostgreSQL', 'EJS', 'find-my-way', 'CSS3', 'Architecture modulaire'],
    focus: 'YouCode UM6P',
    period: '2026',
    githubUrl: 'https://github.com/MoAmiine/MuniSport',
    badge: 'PROJET MAJEUR',
  },
  {
    number: '04',
    title: 'AMATEUR2PRO',
    image: '/images/projects/amateur2pro.jpg',
    type: 'E-Sports App',
    summary: 'Plateforme web de tournois e-sports pour amateurs : création de championnats, gestion d’équipes, planification des matchs et scores.',
    description: 'Développement d’une application web permettant la gestion complète de tournois e-sports pour joueurs amateurs : création de tournois, gestion des équipes, planification des matchs, saisie des scores et système d’annonces.',
    tags: ['Laravel', 'Blade', 'Tailwind CSS', 'JavaScript', 'MySQL', 'MVC', 'UML'],
    focus: 'YouCode UM6P',
    period: '2026',
    githubUrl: 'https://github.com/MoAmiine/Amateur2pro',
    badge: 'APPLICATION WEB',
  },
  {
    number: '05',
    title: 'TRUCKFLOW',
    image: '/images/projects/truckflow.jpg',
    type: 'API Logistique',
    summary: 'API RESTful de gestion de flotte de transport routier : contrôle des véhicules, conducteurs certifiés et assignation des tournées.',
    description: 'API de gestion logistique pour les entreprises de transport de fret routier. Endpoints CRUD normalisés, traçabilité des missions et validation stricte.',
    tags: ['Node.js', 'Express.js', 'RESTful API', 'JavaScript', 'Postman'],
    focus: 'Projet Personnel',
    period: '2026',
    githubUrl: 'https://github.com/MoAmiine/TruckFlow',
    badge: 'BACKEND API',
  },
  {
    number: '06',
    title: 'CLICK FAST',
    image: '/images/projects/clickfast.jpg',
    type: 'High Precision UI',
    summary: 'Application web de benchmarking de réflexes visuels et moteurs mesurant le temps de réaction au milliseconde près.',
    description: 'Spécification fonctionnelle & technique d’une application web de réflexes et précision. Mesure de latence haute précision avec window.performance.now() et transitions instantanées.',
    tags: ['JavaScript (ES6+)', 'DOM High-Res API', 'CSS3 Keyframes'],
    focus: 'YouCode Experiment',
    period: '2026',
    githubUrl: 'https://github.com/MoAmiine/Click-Fast',
    badge: 'FRONTEND HIGH-PERF',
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
