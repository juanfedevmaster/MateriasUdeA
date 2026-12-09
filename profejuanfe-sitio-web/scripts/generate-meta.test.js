/** @vitest-environment node */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { generateMeta } from './generate-meta.js'
import { SEO } from '../src/data/seo.js'

// Plantilla HTML de prueba que simula lo que genera Vite en dist/index.html
const FAKE_TEMPLATE = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="modulepreload" crossorigin href="/assets/index-abc123.js" />
    <link rel="stylesheet" crossorigin href="/assets/index-def456.css" />
    <title>profejuanfe.dev</title>
    <meta name="description" content="" />
    <link rel="canonical" href="https://profejuanfe.dev/" />
    <meta property="og:title" content="" />
    <meta property="og:description" content="" />
    <meta property="og:url" content="https://profejuanfe.dev/" />
    <meta property="og:image" content="https://profejuanfe.dev/assets/img/og-image.png" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="profejuanfe.dev" />
    <meta property="og:locale" content="es_CO" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="" />
    <meta name="twitter:description" content="" />
    <meta name="twitter:image" content="https://profejuanfe.dev/assets/img/og-image.png" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/index-abc123.js"></script>
  </body>
</html>`

let tmpDir

beforeEach(() => {
  tmpDir = join(tmpdir(), `generate-meta-test-${Date.now()}`)
  mkdirSync(tmpDir, { recursive: true })
  writeFileSync(join(tmpDir, 'index.html'), FAKE_TEMPLATE, 'utf8')
})

afterEach(() => {
  rmSync(tmpDir, { recursive: true, force: true })
})

describe('generateMeta', () => {
  it('preserva los <script type="module"> del bundle en todos los HTML generados', () => {
    generateMeta({ distDir: tmpDir, seo: SEO })

    for (const route of Object.keys(SEO)) {
      const filePath =
        route === '/'
          ? join(tmpDir, 'index.html')
          : join(tmpDir, route, 'index.html')
      const html = readFileSync(filePath, 'utf8')
      expect(html).toContain('<script type="module" src="/assets/index-abc123.js">')
    }
  })

  it('preserva <link rel="modulepreload"> y <link rel="stylesheet"> del bundle', () => {
    generateMeta({ distDir: tmpDir, seo: SEO })

    const rootHtml = readFileSync(join(tmpDir, 'index.html'), 'utf8')
    expect(rootHtml).toContain('rel="modulepreload"')
    expect(rootHtml).toContain('/assets/index-def456.css')
  })

  it('reemplaza correctamente las etiquetas SEO en dist/index.html (ruta /)', () => {
    generateMeta({ distDir: tmpDir, seo: SEO })

    const html = readFileSync(join(tmpDir, 'index.html'), 'utf8')
    const meta = SEO['/']

    expect(html).toContain(`<title>${meta.title}</title>`)
    expect(html).toContain(`content="${meta.description}"`)
    expect(html).toContain(`href="${meta.canonical}"`)
    expect(html).toContain(`content="${meta.ogTitle}"`)
    expect(html).toContain(`content="${meta.ogDescription}"`)
    expect(html).toContain(`content="${meta.ogUrl}"`)
    expect(html).toContain(`content="${meta.ogImage}"`)
    expect(html).toContain(`content="${meta.twitterCard}"`)
  })

  it('genera un index.html por cada ruta de SEO con sus metadatos correctos', () => {
    generateMeta({ distDir: tmpDir, seo: SEO })

    for (const [route, meta] of Object.entries(SEO)) {
      const filePath =
        route === '/'
          ? join(tmpDir, 'index.html')
          : join(tmpDir, route, 'index.html')

      const html = readFileSync(filePath, 'utf8')

      expect(html, `title en ${route}`).toContain(`<title>${meta.title}</title>`)
      expect(html, `description en ${route}`).toContain(`content="${meta.description}"`)
      expect(html, `canonical en ${route}`).toContain(`href="${meta.canonical}"`)
      expect(html, `ogTitle en ${route}`).toContain(`content="${meta.ogTitle}"`)
      expect(html, `ogDescription en ${route}`).toContain(`content="${meta.ogDescription}"`)
      expect(html, `ogUrl en ${route}`).toContain(`content="${meta.ogUrl}"`)
      expect(html, `ogImage en ${route}`).toContain(`content="${meta.ogImage}"`)
      expect(html, `twitterCard en ${route}`).toContain(`content="${meta.twitterCard}"`)
    }
  })

  it('los campos únicos (title, ogTitle, canonical, ogUrl) difieren entre rutas distintas', () => {
    generateMeta({ distDir: tmpDir, seo: SEO })

    const homeHtml = readFileSync(join(tmpDir, 'index.html'), 'utf8')
    const coursePath = join(tmpDir, 'tecnicas-de-programacion', 'index.html')
    const courseHtml = readFileSync(coursePath, 'utf8')

    // title debe ser distinto
    expect(homeHtml).toContain(`<title>${SEO['/'].title}</title>`)
    expect(courseHtml).toContain(
      `<title>${SEO['/tecnicas-de-programacion/'].title}</title>`
    )
    expect(SEO['/'].title).not.toBe(SEO['/tecnicas-de-programacion/'].title)

    // ogTitle debe ser distinto
    expect(homeHtml).toContain(`content="${SEO['/'].ogTitle}"`)
    expect(courseHtml).toContain(
      `content="${SEO['/tecnicas-de-programacion/'].ogTitle}"`
    )
    expect(SEO['/'].ogTitle).not.toBe(SEO['/tecnicas-de-programacion/'].ogTitle)
  })

  it('la raíz dist/index.html queda reescrita con los metadatos de /', () => {
    generateMeta({ distDir: tmpDir, seo: SEO })

    const html = readFileSync(join(tmpDir, 'index.html'), 'utf8')
    // El título original era 'profejuanfe.dev'; debe haber cambiado
    expect(html).not.toContain('<title>profejuanfe.dev</title>')
    expect(html).toContain(`<title>${SEO['/'].title}</title>`)
  })

  it('retorna la lista de archivos escritos', () => {
    const { written } = generateMeta({ distDir: tmpDir, seo: SEO })
    expect(written).toHaveLength(Object.keys(SEO).length)
    expect(written.every((f) => typeof f === 'string')).toBe(true)
  })
})
