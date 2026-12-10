/** @vitest-environment node */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const CONFIG_PATH = resolve(__dirname, 'staticwebapp.config.json')

describe('public/staticwebapp.config.json', () => {
  let config

  beforeAll(() => {
    const raw = readFileSync(CONFIG_PATH, 'utf8')
    config = JSON.parse(raw)
  })

  it('es un JSON válido y parseable', () => {
    expect(config).toBeDefined()
    expect(typeof config).toBe('object')
  })

  it('contiene globalHeaders', () => {
    expect(config).toHaveProperty('globalHeaders')
  })

  it('globalHeaders tiene Cache-Control: no-cache (igual que el BackUp)', () => {
    expect(config.globalHeaders['Cache-Control']).toBe('no-cache')
  })

  it('contiene navigationFallback', () => {
    expect(config).toHaveProperty('navigationFallback')
  })

  it('navigationFallback.rewrite apunta a /index.html', () => {
    expect(config.navigationFallback.rewrite).toBe('/index.html')
  })

  it('navigationFallback.exclude es un array no vacío', () => {
    expect(Array.isArray(config.navigationFallback.exclude)).toBe(true)
    expect(config.navigationFallback.exclude.length).toBeGreaterThan(0)
  })

  // Azure SWA permite máximo un '*' por ruta, así que se lista por curso.
  const CURSOS = [
    'tecnicas-de-programacion',
    'calidad-de-software',
    'arquitectura-de-software',
    'diseno-y-analisis-2',
    'freetech-community',
  ]

  it.each(CURSOS)('navigationFallback.exclude incluye presentaciones de %s', (curso) => {
    expect(config.navigationFallback.exclude).toContain(`/${curso}/presentaciones/*`)
  })

  it.each(CURSOS)('navigationFallback.exclude incluye pdfs de %s', (curso) => {
    expect(config.navigationFallback.exclude).toContain(`/${curso}/pdfs/*`)
  })

  it('navigationFallback.exclude incluye /assets/*', () => {
    expect(config.navigationFallback.exclude).toContain('/assets/*')
  })

  it('navigationFallback.exclude incluye la guía de Java', () => {
    expect(config.navigationFallback.exclude).toContain('/freetech-community/guia-basica-java/*')
  })

  it('navigationFallback.exclude incluye primera-clase-spring-boot', () => {
    expect(config.navigationFallback.exclude).toContain(
      '/freetech-community/primera-clase-spring-boot/*'
    )
  })

  it('navigationFallback.exclude incluye extensiones de archivo (al menos .css y .js)', () => {
    const exclude = config.navigationFallback.exclude
    const hasCss = exclude.some((p) => p.includes('.css'))
    const hasJs = exclude.some((p) => p.includes('.js'))
    expect(hasCss).toBe(true)
    expect(hasJs).toBe(true)
  })

  it('contiene la sección routes con las 7 redirecciones de index.html', () => {
    expect(Array.isArray(config.routes)).toBe(true)
    const redirectRoutes = config.routes.filter((r) => r.redirect !== undefined)
    expect(redirectRoutes.length).toBeGreaterThanOrEqual(7)
  })

  it('la ruta /index.html redirige a / con statusCode 301', () => {
    const rule = config.routes.find((r) => r.route === '/index.html')
    expect(rule).toBeDefined()
    expect(rule.redirect).toBe('/')
    expect(rule.statusCode).toBe(301)
  })

  it('la ruta /perfil-del-profesor/index.html redirige correctamente', () => {
    const rule = config.routes.find((r) => r.route === '/perfil-del-profesor/index.html')
    expect(rule).toBeDefined()
    expect(rule.redirect).toBe('/perfil-del-profesor/')
    expect(rule.statusCode).toBe(301)
  })

  it('la ruta /tecnicas-de-programacion/index.html redirige correctamente', () => {
    const rule = config.routes.find((r) => r.route === '/tecnicas-de-programacion/index.html')
    expect(rule).toBeDefined()
    expect(rule.redirect).toBe('/tecnicas-de-programacion/')
    expect(rule.statusCode).toBe(301)
  })
})
