import { useContext } from 'react'
import { LangContext } from './langContext.js'

/**
 * Hook que devuelve { lang, setLang, dict } del contexto de idioma.
 * Debe usarse dentro de <LangProvider>.
 */
export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) {
    throw new Error('useLang debe usarse dentro de <LangProvider>')
  }
  return ctx
}
