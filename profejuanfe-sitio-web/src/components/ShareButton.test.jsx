import { render, screen, fireEvent, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import ShareButton from './ShareButton.jsx'

describe('ShareButton', () => {
  beforeEach(() => {
    // Restaurar propiedades de navigator antes de cada test
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'https://profejuanfe.dev/tecnicas-de-programacion/' },
    })
    Object.defineProperty(document, 'title', {
      configurable: true,
      writable: true,
      value: 'Técnicas de Programación',
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('con navigator.share disponible', () => {
    it('invoca navigator.share con { title, url } al hacer clic', async () => {
      const shareMock = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: shareMock,
      })

      render(<ShareButton label="Compartir" />)
      await act(async () => {
        fireEvent.click(screen.getByRole('button'))
      })

      expect(shareMock).toHaveBeenCalledOnce()
      expect(shareMock).toHaveBeenCalledWith({
        title: 'Técnicas de Programación',
        url: 'https://profejuanfe.dev/tecnicas-de-programacion/',
      })
    })

    it('no muestra copiedLabel cuando navigator.share está disponible', async () => {
      const shareMock = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: shareMock,
      })

      render(<ShareButton label="Compartir" copiedLabel="¡Enlace copiado!" />)
      await act(async () => {
        fireEvent.click(screen.getByRole('button'))
      })

      expect(screen.queryByText('¡Enlace copiado!')).not.toBeInTheDocument()
      expect(screen.getByText('Compartir')).toBeInTheDocument()
    })
  })

  describe('sin navigator.share (fallback al portapapeles)', () => {
    beforeEach(() => {
      // Eliminar navigator.share
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: undefined,
      })
    })

    it('copia al portapapeles y muestra copiedLabel tras el clic', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      })

      render(<ShareButton label="Compartir" copiedLabel="¡Enlace copiado!" />)
      await act(async () => {
        fireEvent.click(screen.getByRole('button'))
      })

      expect(writeTextMock).toHaveBeenCalledOnce()
      expect(writeTextMock).toHaveBeenCalledWith(
        'https://profejuanfe.dev/tecnicas-de-programacion/'
      )
      expect(screen.getByText('¡Enlace copiado!')).toBeInTheDocument()
    })

    it('el copiedLabel desaparece tras 2 segundos', async () => {
      vi.useFakeTimers()
      const writeTextMock = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: writeTextMock },
      })

      render(<ShareButton label="Compartir" copiedLabel="¡Enlace copiado!" />)
      await act(async () => {
        fireEvent.click(screen.getByRole('button'))
      })

      expect(screen.getByText('¡Enlace copiado!')).toBeInTheDocument()

      await act(async () => {
        vi.advanceTimersByTime(2000)
      })

      expect(screen.queryByText('¡Enlace copiado!')).not.toBeInTheDocument()
      expect(screen.getByText('Compartir')).toBeInTheDocument()

      vi.useRealTimers()
    })

    it('muestra el label por defecto "Compartir" cuando no se pasa prop', async () => {
      render(<ShareButton />)
      expect(screen.getByText('Compartir')).toBeInTheDocument()
    })
  })

  describe('props de texto', () => {
    it('muestra el label pasado como prop', () => {
      render(<ShareButton label="Share" />)
      expect(screen.getByText('Share')).toBeInTheDocument()
    })

    it('con label explícito "Compartir" ignora el idioma del contexto', () => {
      // No necesita LangProvider — el label viene directo como prop
      render(<ShareButton label="Compartir" />)
      expect(screen.getByText('Compartir')).toBeInTheDocument()
    })
  })
})
