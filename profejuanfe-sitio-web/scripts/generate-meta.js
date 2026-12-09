#!/usr/bin/env node
/**
 * scripts/generate-meta.js
 *
 * Postbuild: lee dist/index.html, reemplaza las etiquetas SEO por los valores
 * de cada ruta definida en src/data/seo.js y escribe dist/<ruta>/index.html.
 * Preserva todos los <script>, <link rel="modulepreload"> y <link rel="stylesheet">
 * del bundle generado por Vite.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = join(__dirname, '..')

/**
 * Aplica los metadatos SEO al HTML de plantilla.
 *
 * @param {string} html - Contenido HTML de la plantilla (dist/index.html).
 * @param {object} meta - Objeto de metadatos de la ruta.
 * @returns {string} HTML con las etiquetas SEO reemplazadas.
 */
function applyMeta(html, meta) {
  let out = html

  // <title>
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)

  // <meta name="description">
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${meta.description}" />`
  )

  // <link rel="canonical">
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${meta.canonical}" />`
  )

  // <meta property="og:title">
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${meta.ogTitle}" />`
  )

  // <meta property="og:description">
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${meta.ogDescription}" />`
  )

  // <meta property="og:url">
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${meta.ogUrl}" />`
  )

  // <meta property="og:image"> — reemplazar si existe, o insertar antes de </head>
  if (/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/.test(out)) {
    out = out.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
      `<meta property="og:image" content="${meta.ogImage}" />`
    )
  } else {
    out = out.replace('</head>', `  <meta property="og:image" content="${meta.ogImage}" />\n  </head>`)
  }

  // <meta property="og:type">
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${meta.ogType}" />`
  )

  // <meta name="twitter:card"> — reemplazar si existe, o insertar antes de </head>
  if (/<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/.test(out)) {
    out = out.replace(
      /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:card" content="${meta.twitterCard}" />`
    )
  } else {
    out = out.replace('</head>', `  <meta name="twitter:card" content="${meta.twitterCard}" />\n  </head>`)
  }

  // <meta name="twitter:title"> — reemplazar si existe, o insertar antes de </head>
  if (/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/.test(out)) {
    out = out.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:title" content="${meta.twitterTitle}" />`
    )
  } else {
    out = out.replace('</head>', `  <meta name="twitter:title" content="${meta.twitterTitle}" />\n  </head>`)
  }

  // <meta name="twitter:description"> — reemplazar si existe, o insertar antes de </head>
  if (/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/.test(out)) {
    out = out.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:description" content="${meta.twitterDescription}" />`
    )
  } else {
    out = out.replace('</head>', `  <meta name="twitter:description" content="${meta.twitterDescription}" />\n  </head>`)
  }

  // <meta name="twitter:image"> — reemplazar si existe, o insertar antes de </head>
  if (/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/.test(out)) {
    out = out.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
      `<meta name="twitter:image" content="${meta.twitterImage}" />`
    )
  } else {
    out = out.replace('</head>', `  <meta name="twitter:image" content="${meta.twitterImage}" />\n  </head>`)
  }

  return out
}

/**
 * Genera un HTML por ruta en distDir, reemplazando las etiquetas SEO.
 *
 * @param {object} options
 * @param {string} options.distDir - Ruta absoluta al directorio dist.
 * @param {object} options.seo - Objeto SEO indexado por ruta (como src/data/seo.js).
 * @returns {{ written: string[] }} Rutas de archivos escritos.
 */
export function generateMeta({ distDir, seo }) {
  const templatePath = join(distDir, 'index.html')
  const template = readFileSync(templatePath, 'utf8')
  const written = []

  for (const [path, meta] of Object.entries(seo)) {
    const html = applyMeta(template, meta)

    if (path === '/') {
      // Sobrescribir dist/index.html in-place
      writeFileSync(templatePath, html, 'utf8')
      written.push(templatePath)
    } else {
      // dist/<ruta>/index.html
      const outDir = join(distDir, path)
      mkdirSync(outDir, { recursive: true })
      const outPath = join(outDir, 'index.html')
      writeFileSync(outPath, html, 'utf8')
      written.push(outPath)
    }
  }

  return { written }
}

/**
 * Punto de entrada CLI: invocado por `postbuild`.
 */
async function main() {
  const seoModule = await import(
    new URL('../src/data/seo.js', import.meta.url).href
  )
  const { SEO } = seoModule
  const distDir = join(PROJECT_ROOT, 'dist')
  const { written } = generateMeta({ distDir, seo: SEO })
  console.log(`[generate-meta] ${written.length} archivos escritos.`)
  written.forEach((f) => console.log(`  ${f}`))
}

const invokedDirectly =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (invokedDirectly) {
  main().catch((err) => {
    console.error('[generate-meta] Error:', err)
    process.exit(1)
  })
}
