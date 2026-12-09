import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BrandMark from './BrandMark.jsx'

describe('BrandMark', () => {
  it('renderiza el texto JF', () => {
    render(
      <MemoryRouter>
        <BrandMark />
      </MemoryRouter>
    )
    expect(screen.getByText('JF')).toBeInTheDocument()
  })

  it('renderiza profejuanfe.dev', () => {
    render(
      <MemoryRouter>
        <BrandMark />
      </MemoryRouter>
    )
    expect(screen.getByText('profejuanfe.dev')).toBeInTheDocument()
  })

  it('enlaza a la raíz /', () => {
    render(
      <MemoryRouter>
        <BrandMark />
      </MemoryRouter>
    )
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/')
  })
})
