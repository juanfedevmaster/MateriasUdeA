import { Link } from 'react-router-dom'
import BrandMark from './BrandMark.jsx'

/**
 * Header — barra de navegación superior.
 *
 * Props:
 *   navClassName: string  — clase del contenedor de nav (ej. "home-nav", "course-nav", "profile-nav")
 *   showBreadcrumb: bool  — muestra el enlace "Todas las materias" / "Materias"
 *   breadcrumbLabel: string — texto del breadcrumb (por defecto "Todas las materias")
 *   langToggle: ReactNode — slot para LangToggle (HU-07)
 *   shareButton: ReactNode — slot para ShareButton (HU-08)
 */
function Header({
  navClassName = 'home-nav',
  showBreadcrumb = false,
  breadcrumbLabel = 'Todas las materias',
  langToggle = null,
  shareButton = null,
}) {
  return (
    <div className={navClassName}>
      <BrandMark />
      <div className="nav-actions">
        {showBreadcrumb && (
          <Link to="/" className="breadcrumb">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
            {breadcrumbLabel}
          </Link>
        )}
        {langToggle}
        {shareButton}
      </div>
    </div>
  )
}

export default Header
