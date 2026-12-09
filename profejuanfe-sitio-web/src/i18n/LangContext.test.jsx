import { render, screen, act } from '@testing-library/react'
import LangProvider from './LangContext.jsx'
import { useLang } from './useLang.js'
import { useT } from './useT.js'

// Componente de ayuda para inspeccionar el contexto
function LangInspector() {
  const { lang, dict } = useLang()
  return (
    <div>
      <span data-testid="lang">{lang}</span>
      <span data-testid="htmlLang">{dict.htmlLang}</span>
    </div>
  )
}

function TInspector({ tKey }) {
  const t = useT()
  return <span data-testid="value">{t(tKey)}</span>
}

describe('LangProvider — estado inicial', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('usa "es" por defecto cuando no hay site-lang en localStorage', () => {
    render(
      <LangProvider>
        <LangInspector />
      </LangProvider>
    )
    expect(screen.getByTestId('lang').textContent).toBe('es')
  })

  it('usa "en" si localStorage tiene site-lang=en', () => {
    localStorage.setItem('site-lang', 'en')
    render(
      <LangProvider>
        <LangInspector />
      </LangProvider>
    )
    expect(screen.getByTestId('lang').textContent).toBe('en')
  })

  it('usa "es" si localStorage tiene un valor inválido', () => {
    localStorage.setItem('site-lang', 'fr')
    render(
      <LangProvider>
        <LangInspector />
      </LangProvider>
    )
    expect(screen.getByTestId('lang').textContent).toBe('es')
  })

  it('actualiza document.documentElement.lang al montar', () => {
    render(
      <LangProvider>
        <LangInspector />
      </LangProvider>
    )
    expect(document.documentElement.lang).toBe('es')
  })
})

describe('LangProvider — cambio de idioma', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('setLang persiste en localStorage', () => {
    function Switcher() {
      const { setLang } = useLang()
      return <button onClick={() => setLang('en')}>switch</button>
    }

    render(
      <LangProvider>
        <Switcher />
      </LangProvider>
    )

    act(() => {
      screen.getByRole('button').click()
    })

    expect(localStorage.getItem('site-lang')).toBe('en')
  })

  it('setLang actualiza document.documentElement.lang', () => {
    function Switcher() {
      const { setLang } = useLang()
      return <button onClick={() => setLang('en')}>switch</button>
    }

    render(
      <LangProvider>
        <Switcher />
      </LangProvider>
    )

    act(() => {
      screen.getByRole('button').click()
    })

    expect(document.documentElement.lang).toBe('en')
  })
})

describe('useT — resolución de claves', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('resuelve clave simple con dot-notation en español', () => {
    render(
      <LangProvider>
        <TInspector tKey="common.share" />
      </LangProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('Compartir')
  })

  it('resuelve clave simple en inglés tras cambiar idioma', () => {
    function App() {
      const { setLang } = useLang()
      return (
        <>
          <button onClick={() => setLang('en')}>en</button>
          <TInspector tKey="common.share" />
        </>
      )
    }

    render(
      <LangProvider>
        <App />
      </LangProvider>
    )

    act(() => {
      screen.getByRole('button', { name: 'en' }).click()
    })

    expect(screen.getByTestId('value').textContent).toBe('Share')
  })

  it('resuelve clave anidada home.heroTitle en español', () => {
    render(
      <LangProvider>
        <TInspector tKey="home.heroTitle" />
      </LangProvider>
    )
    expect(screen.getByTestId('value').textContent).toBe('Arquitectura antes que sintaxis.')
  })

  it('devuelve undefined para clave inexistente', () => {
    function NullInspector() {
      const t = useT()
      const val = t('no.existe.esta.clave')
      return <span data-testid="missing">{val === undefined ? 'undefined' : String(val)}</span>
    }

    render(
      <LangProvider>
        <NullInspector />
      </LangProvider>
    )
    expect(screen.getByTestId('missing').textContent).toBe('undefined')
  })
})
