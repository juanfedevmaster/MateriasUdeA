import { render } from '@testing-library/react'
import RegMarks from './RegMarks.jsx'

describe('RegMarks', () => {
  it('renderiza tl y tr por defecto', () => {
    const { container } = render(<RegMarks />)
    expect(container.querySelector('.reg-mark.tl')).toBeInTheDocument()
    expect(container.querySelector('.reg-mark.tr')).toBeInTheDocument()
  })

  it('no renderiza bl y br por defecto', () => {
    const { container } = render(<RegMarks />)
    expect(container.querySelector('.reg-mark.bl')).not.toBeInTheDocument()
    expect(container.querySelector('.reg-mark.br')).not.toBeInTheDocument()
  })

  it('renderiza las 4 marcas cuando se pasan todas', () => {
    const { container } = render(<RegMarks corners={['tl', 'tr', 'bl', 'br']} />)
    expect(container.querySelector('.reg-mark.tl')).toBeInTheDocument()
    expect(container.querySelector('.reg-mark.tr')).toBeInTheDocument()
    expect(container.querySelector('.reg-mark.bl')).toBeInTheDocument()
    expect(container.querySelector('.reg-mark.br')).toBeInTheDocument()
  })

  it('renderiza solo la esquina especificada', () => {
    const { container } = render(<RegMarks corners={['tl']} />)
    expect(container.querySelector('.reg-mark.tl')).toBeInTheDocument()
    expect(container.querySelector('.reg-mark.tr')).not.toBeInTheDocument()
  })
})
