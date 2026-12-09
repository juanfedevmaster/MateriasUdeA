import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LangProvider from '../i18n/LangContext.jsx'
import { useLang } from '../i18n/useLang.js'
import Profile from './Profile.jsx'

function renderProfile() {
  return render(
    <MemoryRouter initialEntries={['/perfil-del-profesor/']}>
      <LangProvider>
        <Profile />
      </LangProvider>
    </MemoryRouter>
  )
}

function renderProfileEn() {
  function AppWithLangSwitch() {
    const { setLang } = useLang()
    return (
      <>
        <button data-testid="switch-lang" onClick={() => setLang('en')}>
          switch
        </button>
        <Profile />
      </>
    )
  }

  render(
    <MemoryRouter initialEntries={['/perfil-del-profesor/']}>
      <LangProvider>
        <AppWithLangSwitch />
      </LangProvider>
    </MemoryRouter>
  )

  act(() => {
    screen.getByTestId('switch-lang').click()
  })
}

describe('Profile (español)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renderiza el nombre del profesor como h1', () => {
    renderProfile()
    expect(screen.getByRole('heading', { level: 1, name: /Juan Felipe Quintana Gómez/i })).toBeInTheDocument()
  })

  it('renderiza la sección Acerca de mí', () => {
    renderProfile()
    expect(screen.getByText(/Acerca de mí/i)).toBeInTheDocument()
  })

  it('renderiza la sección Experiencia', () => {
    renderProfile()
    expect(screen.getByRole('heading', { level: 2, name: /^Experiencia$/i })).toBeInTheDocument()
  })

  it('renderiza la sección Educación', () => {
    renderProfile()
    expect(screen.getByText(/Educación/i)).toBeInTheDocument()
  })

  it('renderiza la sección de cursos de la UdeA', () => {
    renderProfile()
    expect(screen.getByText(/Cursos que dicto en la Universidad de Antioquia/i)).toBeInTheDocument()
  })

  it('renderiza la empresa Perficient en la experiencia', () => {
    renderProfile()
    const nodes = screen.getAllByText(/Perficient/i)
    expect(nodes.length).toBeGreaterThan(0)
  })

  it('enlace de LinkedIn tiene target="_blank" y rel con noopener', () => {
    renderProfile()
    const linkedIn = screen.getByRole('link', { name: /LinkedIn/i })
    expect(linkedIn).toHaveAttribute('target', '_blank')
    expect(linkedIn).toHaveAttribute('rel', expect.stringContaining('noopener'))
  })

  it('el breadcrumb enlaza a la ruta /', () => {
    renderProfile()
    const breadcrumb = screen.getByRole('link', { name: /Materias/i })
    expect(breadcrumb).toHaveAttribute('href', '/')
  })

  it('renderiza el footer con texto del perfil', () => {
    renderProfile()
    expect(screen.getByText(/Ingeniería de Sistemas · Perfil del profesor/i)).toBeInTheDocument()
  })

  it('la imagen de perfil tiene el alt correcto', () => {
    renderProfile()
    expect(screen.getByAltText(/Juan Felipe Quintana Gómez/i)).toBeInTheDocument()
  })
})

describe('Profile — i18n en inglés', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('con idioma en inglés el encabezado "About me" aparece', () => {
    renderProfileEn()
    expect(screen.getByText(/About me/i)).toBeInTheDocument()
  })

  it('con idioma en inglés el encabezado de experiencia dice "Experience"', () => {
    renderProfileEn()
    expect(screen.getByRole('heading', { level: 2, name: /^Experience$/i })).toBeInTheDocument()
  })

  it('con idioma en inglés el breadcrumb dice "Courses"', () => {
    renderProfileEn()
    const breadcrumb = screen.getByRole('link', { name: /^Courses$/i })
    expect(breadcrumb).toHaveAttribute('href', '/')
  })

  it('con idioma en inglés el footer dice "Faculty profile"', () => {
    renderProfileEn()
    expect(screen.getByText(/Faculty profile/i)).toBeInTheDocument()
  })

  it('con idioma en inglés "Courses I teach at Universidad de Antioquia" aparece', () => {
    renderProfileEn()
    expect(screen.getByText(/Courses I teach at Universidad de Antioquia/i)).toBeInTheDocument()
  })
})
