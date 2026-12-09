import { render, screen } from '@testing-library/react'
import TitleBlock from './TitleBlock.jsx'

const udea4Cells = [
  { label: 'Código', value: '2554608' },
  { label: 'Docente', value: 'Juan Felipe Quintana G.' },
  { label: 'Semestre', value: '2026-2' },
  { label: 'Estado', value: 'Disponible' },
]

const freetech2Cells = [
  { label: 'Docente', value: 'Juan Felipe Quintana G.' },
  { label: 'Estado', value: 'En curso' },
]

describe('TitleBlock', () => {
  it('renderiza las 4 celdas UdeA', () => {
    render(<TitleBlock cells={udea4Cells} />)
    expect(screen.getByText('Código')).toBeInTheDocument()
    expect(screen.getByText('2554608')).toBeInTheDocument()
    expect(screen.getByText('Docente')).toBeInTheDocument()
    expect(screen.getByText('Juan Felipe Quintana G.')).toBeInTheDocument()
    expect(screen.getByText('Semestre')).toBeInTheDocument()
    expect(screen.getByText('2026-2')).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
    expect(screen.getByText('Disponible')).toBeInTheDocument()
  })

  it('renderiza solo 2 celdas para FreeTech (sin Código ni Semestre)', () => {
    render(<TitleBlock cells={freetech2Cells} />)
    expect(screen.getByText('Docente')).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
    expect(screen.getByText('En curso')).toBeInTheDocument()
    expect(screen.queryByText('Código')).not.toBeInTheDocument()
    expect(screen.queryByText('Semestre')).not.toBeInTheDocument()
  })

  it('omite celdas con value undefined', () => {
    const cells = [
      { label: 'Docente', value: 'Juan Felipe Quintana G.' },
      { label: 'Código', value: undefined },
      { label: 'Estado', value: 'En curso' },
    ]
    render(<TitleBlock cells={cells} />)
    expect(screen.getByText('Docente')).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
    expect(screen.queryByText('Código')).not.toBeInTheDocument()
  })

  it('renderiza sin celdas sin crash', () => {
    const { container } = render(<TitleBlock />)
    expect(container.querySelector('.title-block')).toBeInTheDocument()
  })
})
