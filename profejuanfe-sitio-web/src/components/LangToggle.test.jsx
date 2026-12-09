import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LangProvider from '../i18n/LangContext.jsx'
import LangToggle from './LangToggle.jsx'

function renderToggle() {
  return render(
    <MemoryRouter>
      <LangProvider>
        <LangToggle />
      </LangProvider>
    </MemoryRouter>
  )
}

describe('LangToggle', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('muestra "English" cuando el idioma activo es español (valor por defecto)', () => {
    renderToggle()
    expect(screen.getByRole('button').textContent).toContain('English')
  })

  it('al hacer click cambia a inglés y muestra "Español"', () => {
    renderToggle()
    act(() => {
      screen.getByRole('button').click()
    })
    expect(screen.getByRole('button').textContent).toContain('Español')
  })

  it('la preferencia se persiste en localStorage con clave site-lang', () => {
    renderToggle()
    act(() => {
      screen.getByRole('button').click()
    })
    expect(localStorage.getItem('site-lang')).toBe('en')
  })

  it('document.documentElement.lang se actualiza al cambiar idioma', () => {
    renderToggle()
    act(() => {
      screen.getByRole('button').click()
    })
    expect(document.documentElement.lang).toBe('en')
  })

  it('un segundo click vuelve a español', () => {
    renderToggle()
    act(() => {
      screen.getByRole('button').click()
    })
    act(() => {
      screen.getByRole('button').click()
    })
    expect(screen.getByRole('button').textContent).toContain('English')
    expect(localStorage.getItem('site-lang')).toBe('es')
  })

  it('si hay site-lang=en en localStorage, inicia mostrando "Español"', () => {
    localStorage.setItem('site-lang', 'en')
    renderToggle()
    expect(screen.getByRole('button').textContent).toContain('Español')
  })
})
