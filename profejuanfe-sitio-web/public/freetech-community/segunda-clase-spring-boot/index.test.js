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
//  HU-01: Estructura, metadatos y navegación
// ============================================================

describe('HU-01 — título y metadatos', () => {
  it('contiene el título correcto', () => {
    expect(html).toContain(
      '<title>Segunda clase de Spring Boot — FreeTech Community</title>'
    )
  })

  it('contiene og:title con el texto de la página', () => {
    expect(html).toContain(
      'og:title" content="Segunda clase de Spring Boot — FreeTech Community"'
    )
  })

  it('contiene og:image apuntando a /assets/img/og-image.png', () => {
    expect(html).toContain('https://profejuanfe.dev/assets/img/og-image.png')
  })

  it('contiene canonical y og:url absolutas de la página', () => {
    expect(html).toContain(
      'href="https://profejuanfe.dev/freetech-community/segunda-clase-spring-boot/"'
    )
    expect(html).toContain(
      'og:url" content="https://profejuanfe.dev/freetech-community/segunda-clase-spring-boot/"'
    )
  })
})

describe('HU-01 — header y breadcrumb', () => {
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
    expect(html).toContain('<h1>Segunda clase de Spring Boot</h1>')
  })
})

describe('HU-01 — barra sticky y scroll', () => {
  it('la hoja de estilos define .bar con position:sticky', () => {
    expect(html).toContain('position:sticky')
  })

  it('la hoja de estilos define top:0', () => {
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

describe('HU-01 — 6 anclas de navegación en orden', () => {
  const NAV_ANCHORS = [
    '#dtos',
    '#mapeo',
    '#validacion',
    '#excepciones',
    '#respuestas-error',
    '#ia',
  ]

  it('la barra .nav contiene todas las anclas', () => {
    for (const anchor of NAV_ANCHORS) {
      expect(html).toContain(`href="${anchor}"`)
    }
  })

  it('las anclas aparecen en el orden correcto dentro de la barra .nav', () => {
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
//  HU-02: Secciones técnicas
// ============================================================

describe('HU-02 — 5 secciones técnicas presentes', () => {
  const SECTIONS = [
    { id: 'dtos', title: '¿Qué es un DTO y por qué usarlo?' },
    { id: 'mapeo', title: 'Mapeo entre entidad y DTO' },
    { id: 'validacion', title: 'Validación con Bean Validation' },
    { id: 'excepciones', title: 'Manejo de excepciones' },
    { id: 'respuestas-error', title: 'Respuestas de error estandarizadas' },
  ]

  for (const { id, title } of SECTIONS) {
    it(`la sección #${id} existe`, () => {
      expect(html).toContain(`id="${id}"`)
    })

    it(`la sección #${id} tiene h2 con el título correcto`, () => {
      expect(html).toContain(`<h2>${title}</h2>`)
    })
  }

  it('las 5 secciones aparecen en el orden correcto', () => {
    const ids = SECTIONS.map((s) => s.id)
    const positions = ids.map((id) => html.indexOf(`id="${id}"`))
    for (let i = 0; i < positions.length - 1; i++) {
      expect(positions[i]).toBeLessThan(positions[i + 1])
    }
  })
})

describe('HU-02 — contenido mínimo por sección', () => {
  for (const id of ['dtos', 'mapeo', 'validacion', 'excepciones']) {
    it(`#${id} contiene un bloque .code`, () => {
      const section = html.match(
        new RegExp(`id="${id}"[\\s\\S]*?(?=<section class="card"|</main>)`)
      )
      expect(section).not.toBeNull()
      expect(section[0]).toContain('class="code"')
    })
  }

  it('#validacion contiene una tabla con @Valid, @NotNull, @NotBlank y @Size', () => {
    const section = html.match(
      /id="validacion"[\s\S]*?(?=<section class="card"|<\/main>)/
    )
    expect(section).not.toBeNull()
    const text = section[0]
    expect(text).toContain('<table')
    for (const ann of ['@Valid', '@NotNull', '@NotBlank', '@Size']) {
      expect(text).toContain(ann)
    }
  })

  it('#respuestas-error contiene una tabla con 400, 404 y 409', () => {
    const section = html.match(
      /id="respuestas-error"[\s\S]*?(?=<section class="card"|<\/main>)/
    )
    expect(section).not.toBeNull()
    const text = section[0]
    expect(text).toContain('<table')
    for (const code of ['400', '404', '409']) {
      expect(text).toContain(code)
    }
  })
})

describe('HU-02 — script: patrón del botón Copiar', () => {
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
//  HU-03: Sección de IA
// ============================================================

describe('HU-03 — sección de IA', () => {
  it('existe la sección con id="ia"', () => {
    expect(html).toContain('id="ia"')
  })

  it('la sección #ia tiene estilo diferenciado (clase "ia")', () => {
    expect(html).toContain('class="card ia"')
  })

  it('el CSS define estilos para .card.ia usando --accent-2', () => {
    expect(html).toContain('--accent-2')
    expect(html).toContain('.card.ia')
  })

  it('el h2 de la sección #ia contiene "IA"', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    expect(iaSection[0]).toMatch(/IA/)
  })

  it('la sección #ia tiene al menos dos subsecciones (dos h3)', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    const h3Matches = iaSection[0].match(/<h3>/g)
    expect(h3Matches).not.toBeNull()
    expect(h3Matches.length).toBeGreaterThanOrEqual(2)
  })

  it('la sección #ia menciona la herramienta Claude', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    expect(iaSection[0]).toContain('Claude')
  })

  it('la sección #ia contiene al menos un comentario <!-- TODO', () => {
    const iaSection = html.match(/id="ia"[\s\S]*?(?=<\/section>)/)
    expect(iaSection).not.toBeNull()
    expect(iaSection[0]).toContain('<!-- TODO')
  })
})

// ============================================================
//  HU-04: Botón Descargar PDF y @media print
// ============================================================

describe('HU-04 — botón Descargar PDF', () => {
  it('existe un botón con texto "Descargar PDF"', () => {
    expect(html).toContain('Descargar PDF')
  })

  it('el botón tiene id="print-btn"', () => {
    expect(html).toContain('id="print-btn"')
  })

  it('el botón no tiene ocultamiento inline', () => {
    const btnMatch = html.match(/<button[^>]*id="print-btn"[^>]*>/)
    expect(btnMatch).not.toBeNull()
    expect(btnMatch[0]).not.toContain('display:none')
    expect(btnMatch[0]).not.toContain('visibility:hidden')
  })

  it('el script contiene window.print', () => {
    expect(html).toContain('window.print')
  })
})

describe('HU-04 — @media print', () => {
  it('el <style> inline contiene @media print', () => {
    expect(html).toContain('@media print')
  })

  it('@media print oculta .bar', () => {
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
//  HU-04: enlace de descarga PPTX
// ============================================================

describe('HU-04 — enlace de descarga PPTX', () => {
  it('existe el enlace con href apuntando al pptx', () => {
    expect(html).toContain('href="presentaciones/SegundaClaseSpringBoot.pptx"')
  })

  it('el enlace tiene el atributo download', () => {
    const linkMatch = html.match(/<a[^>]*SegundaClaseSpringBoot\.pptx[^>]*>/)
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
//  HU-04: comportamiento (jsdom) — botón window.print
// ============================================================

describe('HU-04 — comportamiento jsdom: window.print', () => {
  let scriptContent

  beforeEach(() => {
    const bodyMatch = html.match(/<body>([\s\S]*)<\/body>/)
    if (bodyMatch) {
      document.body.innerHTML = bodyMatch[1]
    }
    const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    scriptContent =
      scriptMatches.length > 0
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

    // eslint-disable-next-line no-new-func
    new Function(scriptContent)()

    const btn = document.getElementById('print-btn')
    expect(btn).not.toBeNull()
    btn.click()

    expect(printMock).toHaveBeenCalledTimes(1)
  })

  it('click en #print-btn no lanza error cuando window.print no existe', () => {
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
//  HU-02: comportamiento jsdom — botón Copiar
// ============================================================

describe('HU-02 — comportamiento jsdom: botón Copiar', () => {
  let scriptContent

  beforeEach(() => {
    vi.useFakeTimers()

    const bodyMatch = html.match(/<body>([\s\S]*)<\/body>/)
    if (bodyMatch) {
      document.body.innerHTML = bodyMatch[1]
    }

    const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    scriptContent =
      scriptMatches.length > 0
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

    copyBtn.click()
    await Promise.resolve()
    await Promise.resolve()

    expect(copyBtn.textContent).toBe('Copiado')
    expect(writeTextMock).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(1600)

    expect(copyBtn.textContent).toBe('Copiar')
    expect(copyBtn.classList.contains('ok')).toBe(false)
  })

  it('fallback sin clipboard: click → "Seleccionado" → vuelve a "Copiar" tras 1600 ms', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    })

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

    vi.advanceTimersByTime(1600)
    expect(copyBtn.textContent).toBe('Copiar')
  })
})
