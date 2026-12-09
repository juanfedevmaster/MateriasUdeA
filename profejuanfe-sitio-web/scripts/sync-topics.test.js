// @vitest-environment node
import { mkdirSync, writeFileSync, readFileSync, existsSync, mkdtempSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, it, expect, beforeEach } from 'vitest'
import { syncTopics, buildTopicsJs } from './sync-topics.js'

// Datos de prueba representativos
const SAMPLE_TOPICS = [
  {
    week: 1,
    slug: 'introduccion',
    title: 'Introducción al curso',
    subtitle: 'Presentación inicial',
    available: true,
  },
  {
    week: 2,
    slug: 'siguiente-semana',
    title: 'Segunda semana',
    subtitle: 'Contenido de la segunda semana',
    available: false,
  },
]

describe('buildTopicsJs', () => {
  it('genera un string con const TOPICS', () => {
    const result = buildTopicsJs(SAMPLE_TOPICS)
    expect(result).toContain('const TOPICS = [')
  })

  it('el resultado es sintácticamente válido y contiene los datos', () => {
    const result = buildTopicsJs(SAMPLE_TOPICS)
    // Evaluar el contenido en un contexto controlado
    const fn = new Function(`${result}; return TOPICS;`)
    const topics = fn()
    expect(Array.isArray(topics)).toBe(true)
    expect(topics).toHaveLength(SAMPLE_TOPICS.length)
    expect(topics[0].slug).toBe('introduccion')
  })
})

describe('syncTopics', () => {
  let tmpDir
  let sourceDir
  let destDir

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), 'sync-topics-test-'))
    sourceDir = join(tmpDir, 'src')
    destDir = join(tmpDir, 'public')
    mkdirSync(sourceDir, { recursive: true })
    mkdirSync(destDir, { recursive: true })

    // Crear módulo ES de prueba para el curso ficticio
    const moduleContent = `export default ${JSON.stringify(SAMPLE_TOPICS)};\n`
    writeFileSync(join(sourceDir, 'curso-prueba.js'), moduleContent, 'utf8')
  })

  it('genera public/<curso>/topics.js con const TOPICS', async () => {
    await syncTopics({ sourceDir, destDir, courses: ['curso-prueba'] })

    const dest = join(destDir, 'curso-prueba', 'topics.js')
    expect(existsSync(dest)).toBe(true)

    const content = readFileSync(dest, 'utf8')
    expect(content).toContain('const TOPICS = [')
  })

  it('el archivo generado contiene el mismo número de sesiones que la fuente', async () => {
    await syncTopics({ sourceDir, destDir, courses: ['curso-prueba'] })

    const dest = join(destDir, 'curso-prueba', 'topics.js')
    const content = readFileSync(dest, 'utf8')

    const fn = new Function(`${content}; return TOPICS;`)
    const topics = fn()
    expect(topics).toHaveLength(SAMPLE_TOPICS.length)
  })

  it('retorna written con la ruta del archivo generado', async () => {
    const { written } = await syncTopics({
      sourceDir,
      destDir,
      courses: ['curso-prueba'],
    })

    expect(written).toHaveLength(1)
    expect(written[0]).toContain('curso-prueba')
    expect(written[0]).toContain('topics.js')
  })

  it('es idempotente: segunda ejecución no reescribe si el contenido no cambió', async () => {
    await syncTopics({ sourceDir, destDir, courses: ['curso-prueba'] })

    const dest = join(destDir, 'curso-prueba', 'topics.js')
    const { mtimeMs: mtimeBefore } = (await import('node:fs')).statSync(dest)

    // Pequeña pausa para que el mtime cambie si se reescribe
    await new Promise((r) => setTimeout(r, 50))

    const { written } = await syncTopics({
      sourceDir,
      destDir,
      courses: ['curso-prueba'],
    })

    const { mtimeMs: mtimeAfter } = (await import('node:fs')).statSync(dest)

    expect(written).toHaveLength(0)
    expect(mtimeAfter).toBe(mtimeBefore)
  })

  it('procesa varios cursos y genera un archivo por cada uno', async () => {
    // Crear segundo módulo de prueba
    const module2Content = `export default [{ week: 1, slug: 'tema', title: 'Tema', subtitle: 'Sub', available: true }];\n`
    writeFileSync(join(sourceDir, 'curso-dos.js'), module2Content, 'utf8')

    const { written } = await syncTopics({
      sourceDir,
      destDir,
      courses: ['curso-prueba', 'curso-dos'],
    })

    expect(written).toHaveLength(2)
    expect(existsSync(join(destDir, 'curso-prueba', 'topics.js'))).toBe(true)
    expect(existsSync(join(destDir, 'curso-dos', 'topics.js'))).toBe(true)
  })
})

describe('syncTopics con los 5 cursos reales', () => {
  it('genera los 5 archivos public/<curso>/topics.js correctamente', async () => {
    // Usar los datos reales del proyecto
    const realSourceDir = resolve(process.cwd(), 'src/data/topics')
    const realDestDir = mkdtempSync(join(tmpdir(), 'sync-topics-real-'))
    mkdirSync(realDestDir, { recursive: true })

    const COURSES = [
      'tecnicas-de-programacion',
      'calidad-de-software',
      'arquitectura-de-software',
      'diseno-y-analisis-2',
      'freetech-community',
    ]

    const { written } = await syncTopics({
      sourceDir: realSourceDir,
      destDir: realDestDir,
      courses: COURSES,
    })

    // Deben escribirse los 5 archivos (primera ejecución)
    expect(written).toHaveLength(5)

    for (const curso of COURSES) {
      const dest = join(realDestDir, curso, 'topics.js')
      expect(existsSync(dest)).toBe(true)

      const content = readFileSync(dest, 'utf8')
      expect(content).toContain('const TOPICS = [')

      const fn = new Function(`${content}; return TOPICS;`)
      const topics = fn()
      expect(Array.isArray(topics)).toBe(true)
      expect(topics.length).toBeGreaterThan(0)
    }
  })
})
