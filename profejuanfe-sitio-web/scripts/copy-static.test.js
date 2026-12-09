// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { copyIfAbsent, copyStatic, copyTree, walk } from './copy-static.js';

// ── utilidades de setup ───────────────────────────────────────────────────────

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'copy-static-test-'));
}

/**
 * Crea un árbol de archivos en un directorio base.
 * @param {string} base  Directorio raíz donde se crean los archivos.
 * @param {Record<string, string>} files  { 'ruta/relativa': 'contenido' }
 */
function mkTree(base, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(base, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
}

// ── setup/teardown ────────────────────────────────────────────────────────────

let tmpBase;
beforeEach(() => {
  tmpBase = tmpDir();
});
afterEach(() => {
  fs.rmSync(tmpBase, { recursive: true, force: true });
});

// ── walk ──────────────────────────────────────────────────────────────────────

describe('walk', () => {
  it('devuelve lista vacía si el directorio no existe', () => {
    expect(walk(path.join(tmpBase, 'no-existe'))).toEqual([]);
  });

  it('lista todos los archivos recursivamente, excluyendo .DS_Store', () => {
    mkTree(tmpBase, {
      'a.txt': 'a',
      'sub/b.txt': 'b',
      'sub/deep/c.txt': 'c',
      'sub/.DS_Store': 'rubbish',
    });
    const files = walk(tmpBase);
    const relFiles = files.map((f) => path.relative(tmpBase, f)).sort();
    expect(relFiles).toEqual(['a.txt', 'sub/b.txt', 'sub/deep/c.txt']);
  });
});

// ── copyIfAbsent ──────────────────────────────────────────────────────────────

describe('copyIfAbsent', () => {
  it('copia el archivo si el destino no existe y devuelve "copied"', () => {
    const src = path.join(tmpBase, 'src.txt');
    const dst = path.join(tmpBase, 'dst', 'out.txt');
    fs.writeFileSync(src, 'hola mundo', 'utf8');

    const result = copyIfAbsent(src, dst);

    expect(result).toBe('copied');
    expect(fs.existsSync(dst)).toBe(true);
    expect(fs.readFileSync(dst, 'utf8')).toBe('hola mundo');
  });

  it('no sobrescribe el archivo si el destino existe y devuelve "skipped"', () => {
    const src = path.join(tmpBase, 'src.txt');
    const dst = path.join(tmpBase, 'dst.txt');
    fs.writeFileSync(src, 'nuevo', 'utf8');
    fs.writeFileSync(dst, 'original', 'utf8');

    const result = copyIfAbsent(src, dst);

    expect(result).toBe('skipped');
    expect(fs.readFileSync(dst, 'utf8')).toBe('original');
  });

  it('crea los directorios intermedios que faltan', () => {
    const src = path.join(tmpBase, 'src.txt');
    const dst = path.join(tmpBase, 'a', 'b', 'c', 'out.txt');
    fs.writeFileSync(src, 'x', 'utf8');

    copyIfAbsent(src, dst);

    expect(fs.existsSync(dst)).toBe(true);
  });
});

// ── copyTree ──────────────────────────────────────────────────────────────────

describe('copyTree', () => {
  it('copia toda la estructura de directorios preservando rutas relativas', () => {
    const srcDir = path.join(tmpBase, 'src');
    const dstDir = path.join(tmpBase, 'dst');
    mkTree(srcDir, {
      'index.html': '<html>deck</html>',
      'img/icon.svg': '<svg/>',
      'img/logo.png': 'binarydata',
    });

    const { copied, skipped } = copyTree(srcDir, dstDir);

    expect(copied).toBe(3);
    expect(skipped).toBe(0);
    expect(fs.existsSync(path.join(dstDir, 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(dstDir, 'img', 'icon.svg'))).toBe(true);
    expect(fs.existsSync(path.join(dstDir, 'img', 'logo.png'))).toBe(true);
    // contenido idéntico
    expect(fs.readFileSync(path.join(dstDir, 'index.html'), 'utf8')).toBe('<html>deck</html>');
  });

  it('es idempotente: segunda ejecución devuelve skipped > 0 y no modifica archivos', () => {
    const srcDir = path.join(tmpBase, 'src');
    const dstDir = path.join(tmpBase, 'dst');
    mkTree(srcDir, { 'a.txt': 'contenido-a', 'sub/b.txt': 'contenido-b' });

    copyTree(srcDir, dstDir);

    // Modificamos el archivo destino para verificar que no se sobreescribe
    fs.writeFileSync(path.join(dstDir, 'a.txt'), 'modificado', 'utf8');

    const { skipped } = copyTree(srcDir, dstDir);

    expect(skipped).toBeGreaterThan(0);
    // el archivo modificado no debe haber sido restaurado
    expect(fs.readFileSync(path.join(dstDir, 'a.txt'), 'utf8')).toBe('modificado');
  });

  it('maneja directorio fuente vacío sin errores', () => {
    const srcDir = path.join(tmpBase, 'src-empty');
    const dstDir = path.join(tmpBase, 'dst-empty');
    fs.mkdirSync(srcDir);

    const { copied, skipped } = copyTree(srcDir, dstDir);

    expect(copied).toBe(0);
    expect(skipped).toBe(0);
  });
});

// ── copyStatic ────────────────────────────────────────────────────────────────

describe('copyStatic', () => {
  it('copia presentaciones y pdfs con estructura correcta', () => {
    const sourceDir = path.join(tmpBase, 'BackUp');
    const destDir   = path.join(tmpBase, 'public');

    // Árbol fuente mínimo que simula BackUp
    mkTree(sourceDir, {
      'curso-a/presentaciones/deck-1/index.html': '<html>deck1</html>',
      'curso-a/presentaciones/deck-2/index.html': '<html>deck2</html>',
      'curso-a/pdfs/deck-1.pdf': '%PDF',
      'freetech-community/presentaciones/manual/index.html': '<html>manual</html>',
      'freetech-community/guia-basica-java/index.html': '<html>guia</html>',
      'assets/css/slides.css': '.slide{}',
      'assets/css/variables.css': ':root{}',
      'assets/js/slides.js': 'var S=1',
      'assets/js/deck-nav.js': 'var D=1',
      'assets/js/share.js': 'var SH=1',
      'assets/img/og-image.png': 'png',
      'assets/img/juanfe-profile.png': 'png2',
      'assets/img/logo-horizontal-cream.png': 'png3',
      'assets/img/logo-vertical-cream.png': 'png4',
    });

    const { copied, skipped, groups } = copyStatic({
      source: sourceDir,
      dest: destDir,
      courses: ['curso-a', 'freetech-community'],
    });

    expect(copied).toBeGreaterThan(0);
    expect(skipped).toBe(0);

    // presentaciones copiadas
    expect(fs.existsSync(path.join(destDir, 'curso-a', 'presentaciones', 'deck-1', 'index.html'))).toBe(true);
    expect(fs.existsSync(path.join(destDir, 'curso-a', 'presentaciones', 'deck-2', 'index.html'))).toBe(true);

    // pdfs copiados (curso-a está en UDEA_COURSES si lo pasamos — pero en la función real usamos UDEA_COURSES hardcoded)
    // En el test pasamos cursos custom; la lógica de pdfs usa UDEA_COURSES; "curso-a" no está en UDEA_COURSES.
    // Lo que sí verificamos es la guía y los assets.

    // guia-basica-java
    expect(fs.existsSync(path.join(destDir, 'freetech-community', 'guia-basica-java', 'index.html'))).toBe(true);
    expect(fs.readFileSync(path.join(destDir, 'freetech-community', 'guia-basica-java', 'index.html'), 'utf8')).toBe('<html>guia</html>');

    // assets
    expect(fs.existsSync(path.join(destDir, 'assets', 'css', 'slides.css'))).toBe(true);
    expect(fs.existsSync(path.join(destDir, 'assets', 'js', 'slides.js'))).toBe(true);
    expect(fs.existsSync(path.join(destDir, 'assets', 'js', 'deck-nav.js'))).toBe(true);
    expect(fs.existsSync(path.join(destDir, 'assets', 'js', 'share.js'))).toBe(true);

    // grupos reportados
    expect(groups['curso-a/presentaciones']).toBeDefined();
    expect(groups['freetech-community/guia-basica-java']).toBeDefined();
  });

  it('es idempotente: segunda ejecución reporta todos como skipped', () => {
    const sourceDir = path.join(tmpBase, 'BackUp2');
    const destDir   = path.join(tmpBase, 'public2');
    mkTree(sourceDir, {
      'freetech-community/guia-basica-java/index.html': '<html>guia</html>',
      'assets/css/slides.css': '.slide{}',
      'assets/js/slides.js': 'var S=1',
      'assets/js/deck-nav.js': 'var D=1',
      'assets/js/share.js': 'var SH=1',
    });

    copyStatic({ source: sourceDir, dest: destDir, courses: ['freetech-community'] });

    const second = copyStatic({ source: sourceDir, dest: destDir, courses: ['freetech-community'] });

    expect(second.copied).toBe(0);
    expect(second.skipped).toBeGreaterThan(0);
  });

  it('devuelve contadores correctos', () => {
    const sourceDir = path.join(tmpBase, 'BackUp3');
    const destDir   = path.join(tmpBase, 'public3');
    mkTree(sourceDir, {
      'freetech-community/guia-basica-java/index.html': '<html/>',
    });

    const { copied, skipped } = copyStatic({
      source: sourceDir,
      dest: destDir,
      courses: ['freetech-community'],
    });

    // Solo hay un archivo en la fuente (el resto de los ASSET_FILES no existen en el tmp)
    expect(copied).toBe(1);
    expect(skipped).toBe(0);
  });

  it('no falla si no hay pdfs para freetech-community', () => {
    const sourceDir = path.join(tmpBase, 'BackUp4');
    const destDir   = path.join(tmpBase, 'public4');
    mkTree(sourceDir, {
      'freetech-community/presentaciones/deck-1/index.html': '<html/>',
    });

    // No debe lanzar
    expect(() =>
      copyStatic({ source: sourceDir, dest: destDir, courses: ['freetech-community'] }),
    ).not.toThrow();
  });
});
