import { useEffect } from 'react'
import { SEO } from '../data/seo.js'

/**
 * Hook que, dado un path de ruta (ej. '/tecnicas-de-programacion/'),
 * actualiza document.title y devuelve el objeto SEO completo para que
 * la página lo use al renderizar <title> y <meta> como JSX (React 19).
 *
 * @param {string} path - Ruta canónica (con barras), ej. '/'
 * @returns {object} Objeto con title, description, canonical, ogTitle, ...
 */
export function useSeo(path) {
  const meta = SEO[path] ?? null

  useEffect(() => {
    if (meta?.title) {
      document.title = meta.title
    }
  }, [meta])

  return meta
}
