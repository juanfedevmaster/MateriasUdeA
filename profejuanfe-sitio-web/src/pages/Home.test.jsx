import { render, screen, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import LangProvider from '../i18n/LangContext.jsx'
import { useLang } from '../i18n/useLang.js'
import Home from './Home.jsx'

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <LangProvider>
        <Home />
      </LangProvider>
    </MemoryRouter>
  )
}

// Helper que renderiza Home y cambia a inglés
function renderHomeEn() {
  function AppWithLangSwitch() {
    const { setLang } = useLang()
    return (
      <>
        <button data-testid="switch-lang" onClick={() => setLang('en')}>
          switch
        </button>
        <Home />
      </>
    )
  }

  render(
    <MemoryRouter initialEntries={['/']}>
      <LangProvider>
        <AppWithLangSwitch />
      </LangProvider>
    </MemoryRouter>
  )

  act(() => {
    screen.getByTestId('switch-lang').click()
  })
}

describe('Home — contenido principal (español)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renderiza el título principal', () => {
    renderHome()
    expect(
      screen.getByRole('heading', { level: 1, name: /Arquitectura antes que sintaxis\./i })
    ).toBeInTheDocument()
  })

  it('renderiza el eyebrow de Ingeniería de Sistemas', () => {
    renderHome()
    const eyebrow = document.querySelector('.home-eyebrow')
    expect(eyebrow).not.toBeNull()
    expect(eyebrow.textContent).toBe('Ingeniería de Sistemas')
  })

  it('renderiza el párrafo descriptivo del hero', () => {
    renderHome()
    expect(screen.getByText(/Material de clase organizado por asignatura/i)).toBeInTheDocument()
  })
})

describe('Home — sección Asignaturas (español)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renderiza el encabezado de la sección Asignaturas', () => {
    renderHome()
    const headings = screen.getAllByRole('heading', { level: 2 })
    const asigHead = headings.find((h) =>
      h.textContent.includes('Asignaturas · Universidad de Antioquia')
    )
    expect(asigHead).toBeTruthy()
  })

  it('renderiza la tarjeta de Técnicas de Programación con enlace a /tecnicas-de-programacion/', () => {
    renderHome()
    const links = screen.getAllByRole('link')
    const courseLink = links.find(
      (l) => l.getAttribute('href') === '/tecnicas-de-programacion/'
    )
    expect(courseLink).toBeTruthy()
    expect(courseLink.textContent).toContain('Técnicas de Programación')
  })

  it('renderiza la tarjeta de Análisis y Diseño 2 con enlace a /diseno-y-analisis-2/', () => {
    renderHome()
    const link = screen.getByRole('link', { name: /Análisis y Diseño 2/i })
    expect(link).toBeInTheDocument()
    expect(link.getAttribute('href')).toBe('/diseno-y-analisis-2/')
  })

  it('renderiza la tarjeta de Arquitectura de Software con enlace a /arquitectura-de-software/', () => {
    renderHome()
    const links = screen.getAllByRole('link')
    const courseLink = links.find(
      (l) => l.getAttribute('href') === '/arquitectura-de-software/'
    )
    expect(courseLink).toBeTruthy()
    expect(courseLink.textContent).toContain('Arquitectura de Software')
  })

  it('renderiza la tarjeta de Calidad de Software con enlace a /calidad-de-software/', () => {
    renderHome()
    const links = screen.getAllByRole('link')
    const courseLink = links.find(
      (l) => l.getAttribute('href') === '/calidad-de-software/'
    )
    expect(courseLink).toBeTruthy()
    expect(courseLink.textContent).toContain('Calidad de Software')
  })

  it('las 4 tarjetas UdeA están presentes con sus h3', () => {
    renderHome()
    const h3s = screen.getAllByRole('heading', { level: 3 })
    const titles = h3s.map((h) => h.textContent)
    expect(titles).toContain('Técnicas de Programación')
    expect(titles).toContain('Análisis y Diseño 2')
    expect(titles).toContain('Arquitectura de Software')
    expect(titles).toContain('Calidad de Software')
  })
})

describe('Home — sección Repositorios del semestre', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renderiza el encabezado de Repositorios', () => {
    renderHome()
    const headings = screen.getAllByRole('heading', { level: 2 })
    const reposHead = headings.find((h) => h.textContent.includes('Repositorios del semestre'))
    expect(reposHead).toBeTruthy()
  })

  it('enlace al repo de Arquitectura de Software abre en nueva pestaña', () => {
    renderHome()
    const link = screen.getByRole('link', { name: /Arquitectura de Software 2026-2/i })
    expect(link).toBeInTheDocument()
    expect(link.getAttribute('href')).toBe('https://github.com/juanfedevmaster/Arquitectura2026-2')
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('enlace al repo de Técnicas de Programación abre en nueva pestaña', () => {
    renderHome()
    const link = screen.getByRole('link', { name: /Técnicas de Programación 2026-2/i })
    expect(link).toBeInTheDocument()
    expect(link.getAttribute('href')).toBe(
      'https://github.com/juanfedevmaster/ProgrammingTechniques2026-2'
    )
    expect(link.getAttribute('target')).toBe('_blank')
  })

  it('enlace al repo de Calidad de Software (GitHub) tiene href correcto', () => {
    renderHome()
    const links = screen.getAllByRole('link')
    const repoLink = links.find(
      (l) =>
        l.getAttribute('href') === 'https://github.com/juanfedevmaster/calidad-de-software'
    )
    expect(repoLink).toBeTruthy()
    expect(repoLink.getAttribute('target')).toBe('_blank')
  })

  it('los 3 enlaces de repositorios son externos', () => {
    renderHome()
    const links = screen.getAllByRole('link')
    const externalRepoLinks = links.filter(
      (l) => l.getAttribute('href') && l.getAttribute('href').startsWith('https://github.com/')
    )
    expect(externalRepoLinks).toHaveLength(3)
  })
})

describe('Home — sección FreeTech Community', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('renderiza el encabezado de FreeTech Community', () => {
    renderHome()
    const headings = screen.getAllByRole('heading', { level: 2 })
    const ftcHead = headings.find((h) => h.textContent.includes('FreeTech Community'))
    expect(ftcHead).toBeTruthy()
  })

  it('renderiza la tarjeta Backend con Spring Boot con enlace a /freetech-community/', () => {
    renderHome()
    const links = screen.getAllByRole('link')
    const ftcLink = links.find((l) => l.getAttribute('href') === '/freetech-community/')
    expect(ftcLink).toBeTruthy()
    expect(ftcLink.textContent).toContain('Backend con Spring Boot')
  })
})

describe('Home — perfil corto del profesor', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('muestra el nombre del profesor en la sección presenta', () => {
    renderHome()
    const nameEl = document.querySelector('.presenta-name')
    expect(nameEl).not.toBeNull()
    expect(nameEl.textContent).toBe('Juan Felipe Quintana Gómez')
  })

  it('enlace "Trayectoria completa" apunta a /perfil-del-profesor/', () => {
    renderHome()
    const link = screen.getByRole('link', { name: /Trayectoria completa/i })
    expect(link).toBeInTheDocument()
    expect(link.getAttribute('href')).toBe('/perfil-del-profesor/')
  })

  it('muestra la imagen de perfil', () => {
    renderHome()
    const img = screen.getByRole('img', { name: /Juan Felipe Quintana Gómez/i })
    expect(img).toBeInTheDocument()
    expect(img.getAttribute('src')).toBe('/assets/img/juanfe-profile.png')
  })
})

describe('Home — i18n en inglés', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('con idioma en inglés muestra "Architecture before syntax."', () => {
    renderHomeEn()
    expect(
      screen.getByRole('heading', { level: 1, name: /Architecture before syntax\./i })
    ).toBeInTheDocument()
  })

  it('con idioma en inglés el eyebrow dice "Systems Engineering"', () => {
    renderHomeEn()
    const eyebrow = document.querySelector('.home-eyebrow')
    expect(eyebrow).not.toBeNull()
    expect(eyebrow.textContent).toBe('Systems Engineering')
  })

  it('con idioma en inglés la sección UdeA dice "Courses · Universidad de Antioquia"', () => {
    renderHomeEn()
    const headings = screen.getAllByRole('heading', { level: 2 })
    const head = headings.find((h) => h.textContent.includes('Courses · Universidad de Antioquia'))
    expect(head).toBeTruthy()
  })

  it('con idioma en inglés los títulos de tarjetas UdeA están en inglés', () => {
    renderHomeEn()
    const h3s = screen.getAllByRole('heading', { level: 3 })
    const titles = h3s.map((h) => h.textContent)
    expect(titles).toContain('Programming Techniques')
    expect(titles).toContain('Analysis and Design 2')
    expect(titles).toContain('Software Architecture')
    expect(titles).toContain('Software Quality')
  })
})
