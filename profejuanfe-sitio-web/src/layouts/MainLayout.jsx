import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'

/**
 * MainLayout — envoltorio común: Header + contenido + Footer.
 *
 * Props:
 *   children: ReactNode
 *   variant: 'home' | 'course' | 'profile' — se pasa al Footer
 *   pageClass: string — clase contenedora (p. ej. "page-home")
 *   navClassName: string — clase del nav (pasa a Header)
 *   showBreadcrumb: bool — pasa a Header
 *   breadcrumbLabel: string — pasa a Header
 *   footerText: string — texto para el Footer en variantes course/profile
 *   langToggle: ReactNode — slot inyectado en Header (HU-07)
 *   shareButton: ReactNode — slot inyectado en Header (HU-08)
 */
function MainLayout({
  children,
  variant = 'home',
  pageClass = '',
  navClassName,
  showBreadcrumb = false,
  breadcrumbLabel,
  footerText,
  langToggle = null,
  shareButton = null,
}) {
  const resolvedNavClass = navClassName || `${variant === 'home' ? 'home' : variant === 'course' ? 'course' : 'profile'}-nav`

  return (
    <div className={pageClass}>
      <Header
        navClassName={resolvedNavClass}
        showBreadcrumb={showBreadcrumb}
        breadcrumbLabel={breadcrumbLabel}
        langToggle={langToggle}
        shareButton={shareButton}
      />
      <main>{children}</main>
      <Footer variant={variant} text={footerText} />
    </div>
  )
}

export default MainLayout
