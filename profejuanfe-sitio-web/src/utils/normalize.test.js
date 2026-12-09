import { normalize } from './normalize.js'

describe('normalize', () => {
  it('convierte a minúsculas', () => {
    expect(normalize('JAVA')).toBe('java')
  })

  it('elimina tildes', () => {
    expect(normalize('Introducción')).toBe('introduccion')
    expect(normalize('análisis')).toBe('analisis')
    expect(normalize('programación')).toBe('programacion')
  })

  it('maneja cadena vacía', () => {
    expect(normalize('')).toBe('')
  })

  it('maneja null/undefined', () => {
    expect(normalize(null)).toBe('')
    expect(normalize(undefined)).toBe('')
  })

  it('combina tildes y mayúsculas', () => {
    expect(normalize('Clases Abstractas')).toBe('clases abstractas')
  })
})
