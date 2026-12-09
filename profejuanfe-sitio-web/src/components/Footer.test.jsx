import { render, screen } from '@testing-library/react'
import Footer from './Footer.jsx'

describe('Footer', () => {
  it('renderiza variante home por defecto', () => {
    render(<Footer />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('variante home contiene el año 2026', () => {
    render(<Footer />)
    const matches = screen.getAllByText(/2026/)
    expect(matches.length).toBeGreaterThan(0)
  })

  it('variante home contiene Juan Felipe Quintana Gómez', () => {
    render(<Footer />)
    expect(screen.getByText(/Juan Felipe Quintana Gómez/)).toBeInTheDocument()
  })

  it('variante course renderiza sin crash', () => {
    render(<Footer variant="course" text="Arquitectura de Software (2554608) · profejuanfe.dev" />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByText(/Arquitectura de Software/)).toBeInTheDocument()
  })

  it('variante profile renderiza sin crash', () => {
    render(<Footer variant="profile" />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByText(/Juan Felipe Quintana Gómez/)).toBeInTheDocument()
  })
})
