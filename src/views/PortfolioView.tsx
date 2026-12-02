/**
 * Compatibilité MVC : la page d'accueil est maintenant rendue par le routeur
 * dans public/PublicPages.tsx. Ce wrapper conserve l'ancien point d'import.
 */
import type { PortfolioExperience } from '../controllers/usePortfolioExperience'
import { HomePage } from './public/PublicPages'

export type PortfolioViewProps = { experience: PortfolioExperience }

export function PortfolioView({ experience }: PortfolioViewProps) {
  return <HomePage reducedMotion={experience.reducedMotion} />
}
