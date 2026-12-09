import { useState, useEffect } from 'react'

const SHARE_ICON = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
)

/**
 * Botón Compartir.
 *
 * Props:
 *   label: string       — texto del botón (por defecto "Compartir")
 *   copiedLabel: string — texto a mostrar tras copiar al portapapeles (por defecto "¡Enlace copiado!")
 *
 * Lógica (igual que ../BackUp/assets/js/share.js):
 *   1. Si navigator.share existe → invocar con { title, url }.
 *   2. Si no → copiar window.location.href al portapapeles y mostrar copiedLabel 2 s.
 */
function ShareButton({ label = 'Compartir', copiedLabel = '¡Enlace copiado!' }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function handleClick() {
    const data = { title: document.title, url: window.location.href }

    if (navigator.share) {
      try {
        await navigator.share(data)
      } catch {
        /* usuario canceló o navegador rechazó — no hacer nada */
      }
      return
    }

    try {
      await navigator.clipboard.writeText(data.url)
      setCopied(true)
    } catch {
      /* portapapeles no disponible — no hacer nada */
    }
  }

  return (
    <button
      className={`share-btn${copied ? ' copied' : ''}`}
      onClick={handleClick}
      type="button"
    >
      {SHARE_ICON}
      <span className="label">{copied ? copiedLabel : label}</span>
    </button>
  )
}

export default ShareButton
