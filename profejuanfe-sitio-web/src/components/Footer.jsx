/**
 * Footer — pie de página.
 *
 * Props:
 *   variant: 'home' | 'course' | 'profile'
 *   text: string — texto personalizado para variantes 'course' y 'profile'
 */
function Footer({ variant = 'home', text = '' }) {
  if (variant === 'course') {
    return (
      <footer className="course-footer home-mono">
        {text || 'profejuanfe.dev'}
      </footer>
    )
  }

  if (variant === 'profile') {
    return (
      <footer className="profile-footer home-mono">
        {text || 'Juan Felipe Quintana Gómez · Ingeniería de Sistemas · Perfil del profesor'}
      </footer>
    )
  }

  // variant === 'home' (default)
  return (
    <footer className="home-footer home-mono">
      <span>© 2026 <strong>Juan Felipe Quintana Gómez</strong> · Ingeniería de Sistemas</span>
      <span>Rev. 2026-2 · profejuanfe.dev</span>
    </footer>
  )
}

export default Footer
