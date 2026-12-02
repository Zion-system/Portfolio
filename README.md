# Jéerry Ndombi — Portfolio

Portfolio professionnel de **Jéerry Ndombi**, développeur Full-Stack basé à Brazzaville, ouvert aux opportunités CDI / CDD.

## Stack

- React + TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Framer Motion et GSAP
- Three.js, React Three Fiber et Drei

## Démarrage

```bash
npm install
npm run dev
```

## Production

```bash
npm run build
npm run preview
```

## Routes publiques

- `/` — accueil immersif : constellation spatiale (Accueil, Services, Projets, À propos, Contact) et récit au scroll de l’idée au produit
- `/services` — services
- `/projets` — galerie des réalisations
- `/projets/:slug` — détail dynamique d’un projet
- `/a-propos` — présentation et méthode
- `/contact` — page de contact (CTA email, téléphone, localisation ; formulaire connecté prévu dans une prochaine étape)
- `/studio` — Motion Studio interne (hors navigation, noindex) : catalogue des motifs d’animation par domaine

## Administration locale

- `/admin/login`
- `/admin/dashboard`
- `/admin/projets`
- `/admin/services`
- `/admin/messages`
- `/admin/competences`
- `/admin/medias`
- `/admin/parametres`

L’espace d’administration fonctionne localement avec `localStorage`. Aucun backend n’est simulé.

## Configuration

Copier `.env.example` vers `.env` et compléter depuis le tableau de bord Supabase / Vercel.
Aucun secret ne doit être committé (`.env*` est ignoré par git). Voir `.env.example` pour la liste des variables (front, Vercel Functions, Edge Function `send-alert`).

## Sécurité

- `robots.txt` exclut `/admin`, `/api` et `/studio` des moteurs.
- L’authentification admin réelle (Supabase Auth + MFA) remplace l’ancienne session purement locale — voir la roadmap dans le dépôt.
