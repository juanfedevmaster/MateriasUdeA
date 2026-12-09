#!/usr/bin/env node
/**
 * sync-topics.js — genera public/<curso>/topics.js a partir de src/data/topics/<curso>.js
 *
 * Se ejecuta en predev y prebuild.
 * Idempotente: solo escribe si el contenido cambió.
 *
 * Firma exportable para tests:
 *   export async function syncTopics({ sourceDir, destDir, courses })
 *   Retorna { written: string[] }
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const COURSES = [
  'tecnicas-de-programacion',
  'calidad-de-software',
  'arquitectura-de-software',
  'diseno-y-analisis-2',
  'freetech-community',
]

/**
 * Serializa un array de topics al formato legado `const TOPICS = [...]`
 * que consumen los decks HTML estáticos.
 *
 * @param {Array} data
 * @returns {string}
 */
export function buildTopicsJs(data) {
  return `/* Generado por scripts/sync-topics.js — no editar. */\nconst TOPICS = ${JSON.stringify(data, null, 2)};\n`
}

/**
 * Genera public/<curso>/topics.js para cada curso.
 *
 * @param {{ sourceDir: string, destDir: string, courses: string[] }}
 * @returns {Promise<{ written: string[] }>}
 */
export async function syncTopics({ sourceDir, destDir, courses }) {
  const written = []

  for (const curso of courses) {
    const srcPath = resolve(sourceDir, `${curso}.js`)
    const destCourseDir = join(destDir, curso)
    const destPath = join(destCourseDir, 'topics.js')

    // Importar dinámicamente el módulo ES
    const mod = await import(pathToFileURL(srcPath).href)
    const data = mod.default

    const newContent = buildTopicsJs(data)

    // Idempotencia: no escribir si el contenido no cambió
    if (existsSync(destPath)) {
      const existing = readFileSync(destPath, 'utf8')
      if (existing === newContent) {
        continue
      }
    }

    mkdirSync(destCourseDir, { recursive: true })
    writeFileSync(destPath, newContent, 'utf8')
    written.push(destPath)
  }

  return { written }
}

// Ejecución CLI
const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))

if (isMain) {
  const projectRoot = resolve(__dirname, '..')
  const sourceDir = join(projectRoot, 'src', 'data', 'topics')
  const destDir = join(projectRoot, 'public')

  syncTopics({ sourceDir, destDir, courses: COURSES })
    .then(({ written }) => {
      if (written.length > 0) {
        console.log(`[sync-topics] escritos: ${written.length} archivo(s)`)
        written.forEach((f) => console.log(`  - ${f}`))
      } else {
        console.log('[sync-topics] sin cambios')
      }
    })
    .catch((err) => {
      console.error('[sync-topics] error:', err)
      process.exit(1)
    })
}
