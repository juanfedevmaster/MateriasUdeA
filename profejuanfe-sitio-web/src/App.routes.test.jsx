/**
 * Pruebas de integración de rutas — HU-10
 * Verifica que cada ruta monta el componente correcto y que los redirects
 * de /index.html llevan a la ruta canónica.
 */
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, Navigate } from 'react-router-dom'
import Course from './pages/Course.jsx'
import Home from './pages/Home.jsx'
import IndexHtmlRedirect from './pages/IndexHtmlRedirect.jsx'
import Profile from './pages/Profile.jsx'
import LangProvider from './i18n/LangContext.jsx'

/**
 * Monta las mismas rutas que App.jsx usando MemoryRouter para controlar
 * la entrada inicial sin necesidad de BrowserRouter.
 */
function renderRoutes(initialEntry) {
  return render(
    <LangProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/index.html" element={<IndexHtmlRedirect />} />
          <Route path="/perfil-del-profesor/" element={<Profile />} />
          <Route path="/perfil-del-profesor/index.html" element={<IndexHtmlRedirect />} />
          <Route path="/:curso/" element={<Course />} />
          <Route path="/:curso/index.html" element={<IndexHtmlRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MemoryRouter>
    </LangProvider>
  )
}

// ---------------------------------------------------------------------------
// Rutas directas
// ---------------------------------------------------------------------------

describe('Rutas directas', () => {
  it('/ renderiza la Home con el título principal', () => {
    renderRoutes('/')
    expect(
      screen.getByRole('heading', { level: 1, name: /Arquitectura antes que sintaxis\./i })
    ).toBeInTheDocument()
  })

  it('/perfil-del-profesor/ renderiza el Perfil', () => {
    renderRoutes('/perfil-del-profesor/')
    expect(
      screen.getByRole('heading', { level: 1, name: /Juan Felipe Quintana Gómez/i })
    ).toBeInTheDocument()
  })

  it('/tecnicas-de-programacion/ renderiza el Course con el título del curso', () => {
    renderRoutes('/tecnicas-de-programacion/')
    expect(screen.getByText('Técnicas de Programación')).toBeInTheDocument()
  })

  it('/calidad-de-software/ renderiza el Course con el título del curso', () => {
    renderRoutes('/calidad-de-software/')
    expect(screen.getByText('Calidad de Software')).toBeInTheDocument()
  })

  it('/arquitectura-de-software/ renderiza el Course', () => {
    renderRoutes('/arquitectura-de-software/')
    expect(screen.getByText('Arquitectura de Software')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// Redirects de /index.html
// ---------------------------------------------------------------------------

describe('Redirects de /index.html', () => {
  it('/index.html redirige a / y renderiza la Home', () => {
    renderRoutes('/index.html')
    expect(
      screen.getByRole('heading', { level: 1, name: /Arquitectura antes que sintaxis\./i })
    ).toBeInTheDocument()
  })

  it('/perfil-del-profesor/index.html redirige a /perfil-del-profesor/ y renderiza el Perfil', () => {
    renderRoutes('/perfil-del-profesor/index.html')
    expect(
      screen.getByRole('heading', { level: 1, name: /Juan Felipe Quintana Gómez/i })
    ).toBeInTheDocument()
  })

  it('/tecnicas-de-programacion/index.html redirige a /tecnicas-de-programacion/', () => {
    renderRoutes('/tecnicas-de-programacion/index.html')
    expect(screen.getByText('Técnicas de Programación')).toBeInTheDocument()
  })

  it('/calidad-de-software/index.html redirige a /calidad-de-software/', () => {
    renderRoutes('/calidad-de-software/index.html')
    expect(screen.getByText('Calidad de Software')).toBeInTheDocument()
  })

  it('/arquitectura-de-software/index.html redirige a /arquitectura-de-software/', () => {
    renderRoutes('/arquitectura-de-software/index.html')
    expect(screen.getByText('Arquitectura de Software')).toBeInTheDocument()
  })

  it('/diseno-y-analisis-2/index.html redirige a /diseno-y-analisis-2/', () => {
    renderRoutes('/diseno-y-analisis-2/index.html')
    expect(screen.getByText('Análisis y Diseño 2')).toBeInTheDocument()
  })

  it('/freetech-community/index.html redirige a /freetech-community/', () => {
    renderRoutes('/freetech-community/index.html')
    expect(screen.getByText('Curso de Backend con Spring Boot')).toBeInTheDocument()
  })
})

// ---------------------------------------------------------------------------
// Ruta 404 — cae a Home
// ---------------------------------------------------------------------------

describe('Ruta no existente', () => {
  it('una ruta inexistente renderiza la Home', () => {
    renderRoutes('/ruta-que-no-existe/')
    // La ruta * → Navigate to="/" → Home; pero como Course captura /:curso/,
    // /ruta-que-no-existe/ cargará Course con slug desconocido y Course
    // redirige a / con Navigate.
    expect(
      screen.getByRole('heading', { level: 1, name: /Arquitectura antes que sintaxis\./i })
    ).toBeInTheDocument()
  })
})
