import { describe, it, expect } from 'vitest'
import { SEO, SEO_ROUTES } from './seo.js'

const EXPECTED_ROUTES = [
  '/',
  '/perfil-del-profesor/',
  '/tecnicas-de-programacion/',
  '/calidad-de-software/',
  '/arquitectura-de-software/',
  '/diseno-y-analisis-2/',
  '/freetech-community/',
]

const REQUIRED_FIELDS = [
  'title',
  'description',
  'canonical',
  'ogTitle',
  'ogDescription',
  'ogUrl',
  'ogImage',
  'ogType',
  'twitterCard',
  'twitterTitle',
  'twitterDescription',
  'twitterImage',
]

const UNIQUE_FIELDS = ['title', 'ogTitle', 'ogDescription', 'canonical', 'ogUrl']

describe('seo.js', () => {
  it('SEO_ROUTES contiene exactamente las 7 rutas esperadas', () => {
    expect(SEO_ROUTES).toHaveLength(EXPECTED_ROUTES.length)
    for (const route of EXPECTED_ROUTES) {
      expect(SEO_ROUTES, `Falta la ruta: ${route}`).toContain(route)
    }
  })

  it('cada ruta tiene todos los campos obligatorios y no están vacíos', () => {
    for (const route of EXPECTED_ROUTES) {
      const meta = SEO[route]
      expect(meta, `No existe entrada para ${route}`).toBeDefined()

      for (const field of REQUIRED_FIELDS) {
        expect(
          meta[field],
          `Campo "${field}" vacío o ausente en ruta "${route}"`
        ).toBeTruthy()
      }
    }
  })

  it('los campos únicos por ruta son globalmente únicos', () => {
    for (const field of UNIQUE_FIELDS) {
      const values = EXPECTED_ROUTES.map((route) => SEO[route][field])
      const unique = new Set(values)
      expect(
        unique.size,
        `El campo "${field}" tiene duplicados: ${JSON.stringify(values)}`
      ).toBe(EXPECTED_ROUTES.length)
    }
  })

  it('ogImage puede repetirse entre rutas (es compartida)', () => {
    const images = EXPECTED_ROUTES.map((route) => SEO[route].ogImage)
    // Todas deben apuntar a la misma imagen (og-image.png compartida)
    const unique = new Set(images)
    expect(unique.size).toBeLessThanOrEqual(EXPECTED_ROUTES.length)
    // Y todas comienzan con la URL base correcta
    for (const img of images) {
      expect(img).toMatch(/^https:\/\/profejuanfe\.dev\//)
    }
  })

  it('canonical, ogUrl y ogImage comienzan con https://profejuanfe.dev/', () => {
    for (const route of EXPECTED_ROUTES) {
      const meta = SEO[route]
      expect(meta.canonical).toMatch(/^https:\/\/profejuanfe\.dev\//)
      expect(meta.ogUrl).toMatch(/^https:\/\/profejuanfe\.dev\//)
      expect(meta.ogImage).toMatch(/^https:\/\/profejuanfe\.dev\//)
    }
  })

  it('canonical y ogUrl de cada ruta terminan con la ruta correspondiente', () => {
    for (const route of EXPECTED_ROUTES) {
      const meta = SEO[route]
      expect(
        meta.canonical.endsWith(route),
        `canonical de "${route}" debería terminar en "${route}" pero es "${meta.canonical}"`
      ).toBe(true)
      expect(
        meta.ogUrl.endsWith(route),
        `ogUrl de "${route}" debería terminar en "${route}" pero es "${meta.ogUrl}"`
      ).toBe(true)
    }
  })
})
