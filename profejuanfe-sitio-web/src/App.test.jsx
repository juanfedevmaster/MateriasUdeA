import { render, screen } from '@testing-library/react'
import LangProvider from './i18n/LangContext.jsx'
import App from './App.jsx'

function renderApp() {
  return render(
    <LangProvider>
      <App />
    </LangProvider>
  )
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renderiza sin errores', () => {
    const { container } = renderApp()
    expect(container).toBeTruthy()
  })

  it('renderiza la Home en la ruta raíz', () => {
    renderApp()
    expect(screen.getByText('Arquitectura antes que sintaxis.')).toBeInTheDocument()
  })
})
