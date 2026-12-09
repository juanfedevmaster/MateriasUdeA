import { useCallback } from 'react'
import { useLang } from './useLang.js'

/**
 * Hook que devuelve una funcion t(key) para resolver cadenas del diccionario activo.
 * Soporta dot-notation: t('home.heroTitle') busca dict.home.heroTitle.
 * Devuelve undefined si la clave no existe.
 */
export function useT() {
  const { dict } = useLang()
  return useCallback(
    (path) => path.split('.').reduce((acc, key) => (acc != null ? acc[key] : undefined), dict),
    [dict]
  )
}
