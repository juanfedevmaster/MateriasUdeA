/** @vitest-environment jsdom */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'

const __dirname = dirname(fileURLToPath(import.meta.url))
const HTML_PATH = resolve(__dirname, 'index.html')

let html

beforeAll(() => {
  html = readFileSync(HTML_PATH, 'utf8')
})

// ============================================================
//  HU-001: Estructura y navegación — inspección de string
// ============================================================

describe('HU-001 — título y metadatos', () => {
  it('contiene el título correcto', () => {
    expect(html).toContain(
      '<title>Primera clase de Spring Boot — FreeTech Community</title>'
    )
  })

  it('contiene og:title con el texto de la página', () => {
    expect(html).toContain(
      'og:title" content="Primera clase de Spring Boot — FreeTech Community"'
    )
  })

  it('contiene og:image apuntando a /assets/img/og-image.png', () => {
    expect(html).toContain('https://profejuanfe.dev/assets/img/og-image.png')
  })

  it('contiene og:url absoluta de la página', () => {
    expect(html).toContain(
      'https://profejuanfe.dev/freetech-community/primera-clase-spring-boot/'
    )
  })
})

describe('HU-001 — header y breadcrumb', () => {
  it('contiene el enlace a ../../index.html (marca JF / home)', () => {
    expect(html).toContain('href="../../index.html"')
  })

  it('contiene la marca "JF" en el header', () => {
    expect(html).toContain('>JF<')
  })

  it('contiene el enlace a ../index.html (← FreeTech Community)', () => {
    expect(html).toContain('href="../index.html"')
  })

  it('el breadcrumb menciona FreeTech Community', () => {
    expect(html).toContain('FreeTech Community')
  })

  it('el <h1> contiene el título de la sesión', () => {
    expect(html).toContain('<h1>Primera clase de Spring Boot</h1>')
  })
})

describe('HU-001 — barra sticky y scroll', () => {
  it('la hoja de estilos define .bar con position:sticky', () => {
    expect(html).toContain('position:sticky')
  })

  it('la hoja de estilos define .bar con top:0', () => {
    expect(html).toContain('top:0')
  })

  it('la hoja de estilos define .nav con overflow-x:auto', () => {
    expect(html).toContain('overflow-x:auto')
  })

  it('el HTML tiene scroll-behavior:smooth', () => {
    expect(html).toContain('scroll-behavior:smooth')
  })

  it('el HTML tiene scroll-padding-top:80px', () => {
    expect(html).toContain('scroll-padding-top:80px')
  })
})

describe('HU-001 — 7 anclas de navegación en orden', () => {
  const NAV_ANCHORS = [
    '#arquitectura',
    '#initializr',
    '#estructura',
    '#inyeccion',
    '#controladores',
    '#verbos',
    '#ia',
  ]

  it('la barra .nav contiene todas las anclas', () => {
    for (const anchor of NAV_ANCHORS) {
      expect(html).toContain(`href="${anchor}"`)
    }
  })

  it('las anclas aparecen en el orden correcto dentro de la barra .nav', () => {
    // Verificar orden extrayendo la sección .nav del HTML
    const navMatch = html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/)
    expect(navMatch).not.toBeNull()
    const navContent = navMatch[1]
    const positions = NAV_ANCHORS.map((a) => navContent.indexOf(`href="${a}"`))
    for (let i = 0; i < positions.length - 1; i++) {
      expect(positions[i]).toBeLessThan(positions[i + 1])
    }
  })
})

// ============================================================
//  HU-002: Secciones técnicas — inspección de string
// ============================================================

describe('HU-002 — 6 secciones técnicas presentes', () => {
  const SECTIONS = [
    { id: 'arquitectura', title: 'Arquitectura de Spring Boot' },
    { id: 'initializr', title: 'Spring Initializr' },
    { id: 'estructura', title: 'Estructura de un proyecto' },
    { id: 'inyeccion', title: 'Inyección de dependencias' },
    { id: 'controladores', title: 'Controladores REST' },
    { id: 'verbos', title: 'Verbos HTTP' },
  ]

  for (const { id, title } of SECTIONS) {
    it(`la sección #${id} existe`, () => {
      expect(html).toContain(`id="${id}"`)
    })

    it(`la sección #${id} tiene h2 con el título correcto`, () => {
      expect(html).toContain(`<h2>${title}</h2>`)
    })
  }

  it('las 6 secciones aparecen en el orden correcto', () => {
    const ids = SECTIONS.map((s) => s.id)
    const positions = ids.map((id) => html.indexOf(`id="${id}"`))
    for (let i = 0; i < positions.length - 1; i++) {
      expect(positions[i]).toBeLessThan(positions[i + 1])
    }
  })
})

describe('HU-002 — contenido mínimo por sección', () => {
  it('#arquitectura contiene .layers (diagrama de capas)', () => {
    expect(html).toContain('class="layers"')
  })

  it('#arquitectura contiene .layer (capas individuales)', () => {
    expect(html).toContain('class="layer')
  })

  it('#arquitectura contiene .larrow (flechas entre capas)', () => {
    expect(html).toContain('class="larrow"')
  })

  it('#arquitectura NO contiene un bloque .code (sin código requerido)', () => {
    // Verificar que el bloque .code no está dentro de la sección #arquitectura
    // Extrae el texto de la sección #arquitectura hasta la siguiente sección
    const archMatch = html.match(
      /id="arquitectura"[\s\S]*?(?=<section class="card"|<\/main>)/
    )
    expect(archMatch).not.toBeNull()
    // Es aceptable que la sección arquitectura no tenga .code según el plan
    // (solo se valida que sí tenga .layers)
    expect(archMatch[0]).not.toContain('class="code"')
  })

  it('#initializr contiene un bloque .code', () => {
    const section = html.match(/id="initializr"[\s\S]*?(?=<section class="card"|<\/main>)/)
    expect(section).not.toBeNull()
    expect(section[0]).toContain('class="code"')
  })

  it('#inyeccion contiene un bloque .code', () => {
    const section = html.match(/id="inyeccion"[\s\S]*?(?=<section class="card"|<\/main>)/)
    expect(section).not.toBeNull()
    expect(section[0]).toContain('class="code"')
  })

  it('#controladores contiene un bloque .code', () => {
    const section = html.match(/id="controladores"[\s\S]*?(?=<section class="card"|<\/main>)/)
    expect(section).not.toBeNull()
    expect(section[0]).toContain('class="code"')
  })

  it('#verbos contiene una tabla con GET, POST, PUT, DELETE, PATCH', () => {
    const section = html.match(/id="verbos"[\s\S]*?(?=<section class="card"|<\/main>)/)
    expect(section).not.toBeNull()
    const verbosText = section[0]
    expect(verbosText).toContain('<table')
    for (const verb of ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']) {
      expect(verbosText).toContain(verb)
    }
  })

  it('#verbos NO contiene un bloque .code (sin código requerido)', () => {
    const section = html.match(/id="verbos"[\s\S]*?(?=<section class="card"|<\/main>)/)
    expect(section).not.toBeNull()
    expect(section[0]).not.toContain('class="code"')
  })
})

describe('HU-002 — script: patrón del botón Copiar', () => {
  it('el script contiene el timer de 1600 ms', () => {
    expect(html).toContain('1600')
  })

  it('el script contiene navigator.clipboard', () => {
    expect(html).toContain('navigator.clipboard')
  })

  it('el script contiene getSelection (fallback)', () => {
    expect(html).toContain('getSelection')
  })

  it("el script cambia el texto del botón a 'Copiado' en el camino feliz", () => {
    expect(html).toContain("b.textContent='Copiado'")
  })

  it("el script cambia el texto del botón a 'Seleccionado' en el fallback", () => {
    expect(html).toContain("b.textContent='Seleccionado'")
  })
})

// ============================================================
//  HU-003: Sección de IA — inspección de string
// ============================================================

describe('HU-003 — sección de IA', () => {
  it('existe la sección con id="ia"', () => {
    expect(html).toContain('id="ia"')
  })

  it('el h2 de la sección #ia contiene "IA"', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    expect(iaSection[0]).toMatch(/IA/)
  })

  it('la sección #ia tiene dos subsecciones (dos h3)', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    const h3Matches = iaSection[0].match(/<h3>/g)
    expect(h3Matches).not.toBeNull()
    expect(h3Matches.length).toBeGreaterThanOrEqual(2)
  })

  it('la sección #ia tiene estilo diferenciado (clase "ia")', () => {
    expect(html).toContain('class="card ia"')
  })

  it('el CSS define estilos para .card.ia usando --accent-2', () => {
    expect(html).toContain('--accent-2')
    expect(html).toContain('.card.ia')
  })

  it('la sección #ia contiene al menos un comentario <!-- TODO', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    expect(iaSection[0]).toContain('<!-- TODO')
  })

  it('la sección #ia menciona la herramienta Claude', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    expect(iaSection[0]).toContain('Claude')
  })
})

// ============================================================
//  HU-004: PDF / @media print — inspección de string
// ============================================================

describe('HU-004 — botón Descargar PDF', () => {
  it('existe un botón con texto "Descargar PDF"', () => {
    expect(html).toContain('Descargar PDF')
  })

  it('el botón tiene id="print-btn"', () => {
    expect(html).toContain('id="print-btn"')
  })

  it('el botón no tiene display:none en su atributo style inline', () => {
    // El botón debe ser visible; el ocultamiento es solo en @media print
    const btnMatch = html.match(/<button[^>]*id="print-btn"[^>]*>/)
    expect(btnMatch).not.toBeNull()
    // No debería tener style="display:none" u otro ocultamiento inline
    expect(btnMatch[0]).not.toContain('display:none')
    expect(btnMatch[0]).not.toContain('visibility:hidden')
  })

  it('el script contiene window.print', () => {
    expect(html).toContain('window.print')
  })
})

describe('HU-004 — @media print', () => {
  it('el <style> inline contiene @media print', () => {
    expect(html).toContain('@media print')
  })

  it('@media print oculta .bar', () => {
    const printBlock = html.match(/@media print\{([\s\S]*?)\}(\s*\n|\s*<\/style>)/)
    expect(printBlock).not.toBeNull()
    // La regla .bar{display:none} debe estar dentro del bloque @media print
    expect(html).toMatch(/@media print\{[\s\S]*?\.bar\{display:none\}/)
  })

  it('@media print oculta #print-btn', () => {
    expect(html).toMatch(/@media print\{[\s\S]*?#print-btn\{display:none\}/)
  })

  it('@media print tiene break-inside:avoid', () => {
    expect(html).toContain('break-inside:avoid')
  })

  it('@media print tiene page-break-inside:avoid', () => {
    expect(html).toContain('page-break-inside:avoid')
  })

  it('@media print tiene print-color-adjust:exact para el header', () => {
    expect(html).toContain('print-color-adjust:exact')
  })
})

// ============================================================
//  HU-004: enlace de descarga PPTX — inspección de string
// ============================================================

describe('HU-004 — enlace de descarga PPTX', () => {
  it('existe el enlace con href apuntando al pptx', () => {
    expect(html).toContain('href="presentaciones/PrimeraClaseSpringBoot.pptx"')
  })

  it('el enlace tiene el atributo download', () => {
    const linkMatch = html.match(/<a[^>]*PrimeraClaseSpringBoot\.pptx[^>]*>/)
    expect(linkMatch).not.toBeNull()
    expect(linkMatch[0]).toContain('download')
  })

  it('el enlace contiene el texto "Descargar presentación (PPTX)"', () => {
    expect(html).toContain('Descargar presentación (PPTX)')
  })

  it('@media print oculta #pptx-link', () => {
    expect(html).toMatch(/@media print\{[\s\S]*?#pptx-link\{display:none\}/)
  })
})

// ============================================================
//  HU-004: comportamiento (jsdom) — botón window.print
// ============================================================

describe('HU-004 — comportamiento jsdom: window.print', () => {
  let scriptContent

  beforeEach(() => {
    // Cargar el body del HTML en el document de jsdom
    const bodyMatch = html.match(/<body>([\s\S]*)<\/body>/)
    if (bodyMatch) {
      document.body.innerHTML = bodyMatch[1]
    }

    // Extraer el contenido del script inline (el último <script> del body)
    const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    scriptContent = scriptMatches.length > 0
      ? scriptMatches[scriptMatches.length - 1][1]
      : ''
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  it('click en #print-btn llama a window.print() exactamente una vez', () => {
    const printMock = vi.fn()
    window.print = printMock

    // Ejecutar el script inline
    // eslint-disable-next-line no-new-func
    new Function(scriptContent)()

    const btn = document.getElementById('print-btn')
    expect(btn).not.toBeNull()
    btn.click()

    expect(printMock).toHaveBeenCalledTimes(1)
  })

  it('click en #print-btn no lanza error cuando window.print no existe', () => {
    // Eliminar window.print simulando entorno sin soporte
    const originalPrint = window.print
    window.print = undefined

    // eslint-disable-next-line no-new-func
    new Function(scriptContent)()

    const btn = document.getElementById('print-btn')
    expect(btn).not.toBeNull()

    expect(() => btn.click()).not.toThrow()

    window.print = originalPrint
  })
})

// ============================================================
//  HU-002: comportamiento jsdom — botón Copiar
// ============================================================

describe('HU-002 — comportamiento jsdom: botón Copiar', () => {
  let scriptContent

  beforeEach(() => {
    vi.useFakeTimers()

    const bodyMatch = html.match(/<body>([\s\S]*)<\/body>/)
    if (bodyMatch) {
      document.body.innerHTML = bodyMatch[1]
    }

    const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    scriptContent = scriptMatches.length > 0
      ? scriptMatches[scriptMatches.length - 1][1]
      : ''
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('camino feliz: click → "Copiado" → vuelve a "Copiar" tras 1600 ms', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    })

    // eslint-disable-next-line no-new-func
    new Function(scriptContent)()

    const copyBtn = document.querySelector('.copy')
    expect(copyBtn).not.toBeNull()

    // Click — dispara el handler async; avanzar microtasks
    copyBtn.click()
    await Promise.resolve()
    await Promise.resolve()

    expect(copyBtn.textContent).toBe('Copiado')
    expect(writeTextMock).toHaveBeenCalledTimes(1)

    // Avanzar 1600 ms
    vi.advanceTimersByTime(1600)

    expect(copyBtn.textContent).toBe('Copiar')
    expect(copyBtn.classList.contains('ok')).toBe(false)
  })

  it('fallback sin clipboard: click → "Seleccionado" → vuelve a "Copiar" tras 1600 ms', async () => {
    // Simular ausencia de navigator.clipboard
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })

    // Mock de getSelection para el fallback
    const mockSelection = { removeAllRanges: vi.fn(), addRange: vi.fn() }
    vi.stubGlobal('getSelection', vi.fn().mockReturnValue(mockSelection))

    // eslint-disable-next-line no-new-func
    new Function(scriptContent)()

    const copyBtn = document.querySelector('.copy')
    expect(copyBtn).not.toBeNull()

    copyBtn.click()
    await Promise.resolve()
    await Promise.resolve()

    expect(copyBtn.textContent).toBe('Seleccionado')

    // No debe lanzar error visible
    vi.advanceTimersByTime(1600)
    expect(copyBtn.textContent).toBe('Copiar')
  })
})
