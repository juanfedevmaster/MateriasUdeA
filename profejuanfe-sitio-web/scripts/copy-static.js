#!/usr/bin/env node
/**
 * scripts/copy-static.js
 * Copia decks, PDFs, guía de Java y assets compartidos desde ../BackUp a public/.
 * - Idempotente: force: false — no sobrescribe archivos existentes en public/.
 * - Reporte por consola: copied/skipped globales y desglose por grupo.
 * - Se ejecuta bajo demanda: npm run copy-static
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ── helpers ──────────────────────────────────────────────────────────────────

/**
 * Recorre recursivamente un directorio y devuelve la lista de archivos
 * (rutas absolutas) que contiene, excluyendo .DS_Store.
 * @param {string} dir  Directorio raíz a recorrer.
 * @returns {string[]}  Rutas absolutas de cada archivo.
 */
export function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.DS_Store') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

/**
 * Copia src → dest solo si dest no existe (force: false).
 * Crea los directorios intermedios que falten.
 * @param {string} src   Ruta absoluta del archivo fuente.
 * @param {string} dest  Ruta absoluta del archivo destino.
 * @returns {'copied'|'skipped'}
 */
export function copyIfAbsent(src, dest) {
  if (fs.existsSync(dest)) {
    return 'skipped';
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  return 'copied';
}

/**
 * Copia recursivamente el árbol srcDir → destDir preservando estructura.
 * No sobrescribe archivos existentes en destDir.
 * @param {string} srcDir   Directorio fuente.
 * @param {string} destDir  Directorio destino.
 * @returns {{ copied: number, skipped: number }}
 */
export function copyTree(srcDir, destDir) {
  const files = walk(srcDir);
  let copied = 0;
  let skipped = 0;

  for (const srcFile of files) {
    const relative = path.relative(srcDir, srcFile);
    const destFile = path.join(destDir, relative);
    const result = copyIfAbsent(srcFile, destFile);
    if (result === 'copied') {
      copied++;
    } else {
      skipped++;
    }
  }

  return { copied, skipped };
}

// ── lógica principal ──────────────────────────────────────────────────────────

const COURSES = [
  'tecnicas-de-programacion',
  'calidad-de-software',
  'arquitectura-de-software',
  'diseno-y-analisis-2',
  'freetech-community',
];

// Cursos UdeA que tienen carpeta pdfs/
const UDEA_COURSES = [
  'tecnicas-de-programacion',
  'calidad-de-software',
  'arquitectura-de-software',
  'diseno-y-analisis-2',
];

// Assets de BackUp/assets que necesitan los decks y la guía
const ASSET_FILES = [
  { from: path.join('assets', 'css', 'slides.css'),    to: path.join('assets', 'css', 'slides.css') },
  { from: path.join('assets', 'css', 'variables.css'), to: path.join('assets', 'css', 'variables.css') },
  { from: path.join('assets', 'js', 'slides.js'),      to: path.join('assets', 'js', 'slides.js') },
  { from: path.join('assets', 'js', 'deck-nav.js'),    to: path.join('assets', 'js', 'deck-nav.js') },
  { from: path.join('assets', 'js', 'share.js'),       to: path.join('assets', 'js', 'share.js') },
  { from: path.join('assets', 'img', 'og-image.png'),              to: path.join('assets', 'img', 'og-image.png') },
  { from: path.join('assets', 'img', 'juanfe-profile.png'),        to: path.join('assets', 'img', 'juanfe-profile.png') },
  { from: path.join('assets', 'img', 'logo-horizontal-cream.png'), to: path.join('assets', 'img', 'logo-horizontal-cream.png') },
  { from: path.join('assets', 'img', 'logo-vertical-cream.png'),   to: path.join('assets', 'img', 'logo-vertical-cream.png') },
];

/**
 * Función principal exportada (testeable).
 * @param {{ source: string, dest: string, courses?: string[] }} opts
 *   source  — ruta absoluta al directorio BackUp
 *   dest    — ruta absoluta al directorio public/
 *   courses — lista de slugs de cursos (default: COURSES)
 * @returns {{ copied: number, skipped: number, groups: Record<string, { copied: number, skipped: number }> }}
 */
export function copyStatic({ source, dest, courses = COURSES } = {}) {
  const groups = {};
  let totalCopied = 0;
  let totalSkipped = 0;

  /**
   * Acumula resultados en un grupo con clave `key`.
   * @param {string} key
   * @param {{ copied: number, skipped: number }} result
   */
  function addGroup(key, result) {
    if (!groups[key]) groups[key] = { copied: 0, skipped: 0 };
    groups[key].copied += result.copied;
    groups[key].skipped += result.skipped;
    totalCopied += result.copied;
    totalSkipped += result.skipped;
  }

  // 1. presentaciones/ por curso
  for (const curso of courses) {
    const srcPres = path.join(source, curso, 'presentaciones');
    const dstPres = path.join(dest, curso, 'presentaciones');
    if (fs.existsSync(srcPres)) {
      const result = copyTree(srcPres, dstPres);
      addGroup(`${curso}/presentaciones`, result);
    }
  }

  // 2. pdfs/ por curso UdeA
  for (const curso of UDEA_COURSES) {
    if (!courses.includes(curso)) continue;
    const srcPdfs = path.join(source, curso, 'pdfs');
    const dstPdfs = path.join(dest, curso, 'pdfs');
    if (fs.existsSync(srcPdfs)) {
      const result = copyTree(srcPdfs, dstPdfs);
      addGroup(`${curso}/pdfs`, result);
    }
  }

  // 3. freetech-community/guia-basica-java/
  if (courses.includes('freetech-community')) {
    const srcGuia = path.join(source, 'freetech-community', 'guia-basica-java');
    const dstGuia = path.join(dest, 'freetech-community', 'guia-basica-java');
    if (fs.existsSync(srcGuia)) {
      const result = copyTree(srcGuia, dstGuia);
      addGroup('freetech-community/guia-basica-java', result);
    }
  }

  // 4. Assets compartidos (archivos individuales)
  for (const { from, to } of ASSET_FILES) {
    const srcFile = path.join(source, from);
    const dstFile = path.join(dest, to);
    if (fs.existsSync(srcFile)) {
      const result = copyIfAbsent(srcFile, dstFile);
      const groupKey = path.dirname(to); // e.g. "assets/css"
      if (!groups[groupKey]) groups[groupKey] = { copied: 0, skipped: 0 };
      if (result === 'copied') {
        groups[groupKey].copied++;
        totalCopied++;
      } else {
        groups[groupKey].skipped++;
        totalSkipped++;
      }
    }
  }

  return { copied: totalCopied, skipped: totalSkipped, groups };
}

// ── CLI entry point ───────────────────────────────────────────────────────────

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Ruta raíz del proyecto React (un nivel arriba de scripts/)
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const sourceDir = path.resolve(projectRoot, '..', 'BackUp');
  const destDir   = path.resolve(projectRoot, 'public');

  if (!fs.existsSync(sourceDir)) {
    console.error(`[copy-static] ERROR: no se encontró el directorio fuente: ${sourceDir}`);
    process.exit(1);
  }

  console.log(`[copy-static] fuente : ${sourceDir}`);
  console.log(`[copy-static] destino: ${destDir}`);
  console.log('');

  const { copied, skipped, groups } = copyStatic({ source: sourceDir, dest: destDir });

  // Desglose por grupo
  const maxKey = Math.max(...Object.keys(groups).map((k) => k.length), 20);
  console.log('Grupo'.padEnd(maxKey + 2) + 'copiados'.padStart(10) + '  omitidos'.padStart(10));
  console.log('-'.repeat(maxKey + 24));
  for (const [key, { copied: c, skipped: s }] of Object.entries(groups)) {
    console.log(key.padEnd(maxKey + 2) + String(c).padStart(10) + String(s).padStart(10));
  }
  console.log('-'.repeat(maxKey + 24));
  console.log('TOTAL'.padEnd(maxKey + 2) + String(copied).padStart(10) + String(skipped).padStart(10));
  console.log('');
  console.log(`[copy-static] listo — copiados: ${copied}, omitidos: ${skipped}`);
}
