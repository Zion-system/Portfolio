import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { usePortfolioExperience } from './controllers/usePortfolioExperience'
import PublicLayout from './views/public/PublicLayout'
import { AboutPage, ContactPage, HomePage, NotFoundPage, ProjectDetailPage, ProjectsPage, ServicesPage } from './views/public/PublicPages'
import StudioPage from './views/public/StudioPage'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

/** Espace d’administration chargé à la demande : le site public reste léger. */
const AdminView = lazy(() => import('./views/admin/AdminView'))

function AdminFallback() {
  return <div className="grid min-h-screen place-items-center bg-[#0C0D18]"><p className="font-mono text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#01E1AA]">Ouverture de l’administration…</p></div>
}

/**
 * Routeur applicatif : les pages publiques et l'espace d'administration sont
 * séparés par des routes propres, sans ancres de navigation inter-page.
 */
/** Repositionne la vue en haut à chaque route (React Router ne le fait pas). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const experience = usePortfolioExperience()
  const motionProps = { reducedMotion: experience.reducedMotion }

  return <BrowserRouter>
    <ScrollToTop />
    <Routes>
      <Route element={<PublicLayout experience={experience} />}>
        <Route path="/" element={<HomePage {...motionProps} />} />
        <Route path="/services" element={<ServicesPage {...motionProps} />} />
        <Route path="/projets" element={<ProjectsPage {...motionProps} />} />
        <Route path="/projets/:slug" element={<ProjectDetailPage {...motionProps} />} />
        <Route path="/a-propos" element={<AboutPage {...motionProps} />} />
        <Route path="/contact" element={<ContactPage {...motionProps} />} />
        <Route path="/studio" element={<StudioPage {...motionProps} />} />
      </Route>
      <Route path="/admin/*" element={<Suspense fallback={<AdminFallback />}><AdminView /></Suspense>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
}
