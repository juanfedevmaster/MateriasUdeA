import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Header from './Header.jsx'

describe('Header', () => {
  it('renderiza la marca JF', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )
    expect(screen.getByText('JF')).toBeInTheDocument()
  })

  it('renderiza profejuanfe.dev', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )
    expect(screen.getByText('profejuanfe.dev')).toBeInTheDocument()
  })

  it('contiene la zona .nav-actions', () => {
    const { container } = render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )
    expect(container.querySelector('.nav-actions')).toBeInTheDocument()
  })

  it('no muestra breadcrumb por defecto', () => {
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    )
    expect(screen.queryByText('Todas las materias')).not.toBeInTheDocument()
  })

  it('muestra breadcrumb cuando showBreadcrumb es true', () => {
    render(
      <MemoryRouter>
        <Header showBreadcrumb breadcrumbLabel="Todas las materias" />
      </MemoryRouter>
    )
    expect(screen.getByText('Todas las materias')).toBeInTheDocument()
  })

  it('renderiza slots de langToggle y shareButton cuando se pasan', () => {
    render(
      <MemoryRouter>
        <Header
          langToggle={<button>English</button>}
          shareButton={<button>Compartir</button>}
        />
      </MemoryRouter>
    )
    expect(screen.getByText('English')).toBeInTheDocument()
    expect(screen.getByText('Compartir')).toBeInTheDocument()
  })
})
