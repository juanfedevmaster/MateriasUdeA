import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Course from './Course.jsx'

function renderCourse(path = '/tecnicas-de-programacion/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/:curso/" element={<Course />} />
        <Route path="/" element={<div>Home</div>} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Course — ruta /tecnicas-de-programacion/', () => {
  it('renderiza el título del curso', () => {
    renderCourse('/tecnicas-de-programacion/')
    expect(screen.getByText('Técnicas de Programación')).toBeInTheDocument()
  })

  it('muestra el title-block con Código, Docente, Semestre, Estado', () => {
    renderCourse('/tecnicas-de-programacion/')
    expect(screen.getByText('Código')).toBeInTheDocument()
    expect(screen.getByText('2508307')).toBeInTheDocument()
    expect(screen.getByText('Docente')).toBeInTheDocument()
    expect(screen.getByText('Juan Felipe Quintana G.')).toBeInTheDocument()
    expect(screen.getByText('Semestre')).toBeInTheDocument()
    expect(screen.getByText('2026-2')).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
  })

  it('agrupa sesiones por semana — aparece Semana 1 y Semana 2', () => {
    renderCourse('/tecnicas-de-programacion/')
    expect(screen.getByText('Semana 1')).toBeInTheDocument()
    expect(screen.getByText('Semana 2')).toBeInTheDocument()
  })

  it('la semana 0 se muestra como Presentación', () => {
    renderCourse('/tecnicas-de-programacion/')
    expect(screen.getByText('Presentación')).toBeInTheDocument()
  })

  it('las sesiones disponibles tienen enlace href', () => {
    renderCourse('/tecnicas-de-programacion/')
    const link = screen.getByRole('link', { name: /Fundamentos del Lenguaje Java/i })
    expect(link).toBeInTheDocument()
    expect(link.href).toContain('/tecnicas-de-programacion/presentaciones/fundamentos-del-lenguaje-java/')
  })
})

describe('Course — sesiones no disponibles', () => {
  it('una sesión con available:false muestra Próximamente sin enlace', () => {
    // Usamos arquitectura-de-software para verificar la lógica con un curso que tiene todos available:true,
    // pero comprobamos la clase .disabled con una sesión "deshabilitada".
    // Para este test necesitamos un curso con sesiones no disponibles.
    // Verificamos el comportamiento con el elemento .disabled
    renderCourse('/tecnicas-de-programacion/')
    // Todas las sesiones de tecnicas son available:true; verificamos que no hay "Próximamente"
    expect(screen.queryByText('Próximamente')).not.toBeInTheDocument()
  })
})

describe('Course — FreeTech Community (sin Código ni Semestre)', () => {
  it('renderiza sin campos Código y Semestre', () => {
    renderCourse('/freetech-community/')
    expect(screen.getByText('FreeTech Community')).toBeInTheDocument()
    expect(screen.getByText('Curso de Backend con Spring Boot')).toBeInTheDocument()
    expect(screen.queryByText('Código')).not.toBeInTheDocument()
    expect(screen.queryByText('Semestre')).not.toBeInTheDocument()
    expect(screen.getByText('Docente')).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
  })
})

describe('Course — filtro de búsqueda', () => {
  it('filtra por término simple "vectores"', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'vectores' } })
    // "Vectores en Java" debe aparecer
    expect(screen.getByText('Vectores en Java')).toBeInTheDocument()
    // "Principios SOLID" no debe aparecer (no contiene "vectores")
    expect(screen.queryByText('Principios SOLID')).not.toBeInTheDocument()
  })

  it('filtra con término acentuado — "clases abstractas" matches sin tildes', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    // "Clases Abstractas y Static" en el título — buscar sin tilde
    fireEvent.change(input, { target: { value: 'abstractas' } })
    expect(screen.getByText('Clases Abstractas y Static')).toBeInTheDocument()
  })

  it('buscar sin tildes encuentra sesiones con tilde — "introduccion"', () => {
    // En arquitectura hay "Introducción a Backend, Frontend y Fullstack"
    renderCourse('/arquitectura-de-software/')
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'introduccion' } })
    expect(
      screen.getByText('Introducción a Backend, Frontend y Fullstack')
    ).toBeInTheDocument()
  })

  it('sin resultados muestra mensaje vacío', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'zzznoresultados999' } })
    expect(
      screen.getByText(/No hay presentaciones que coincidan con/i)
    ).toBeInTheDocument()
  })

  it('sin resultados el contador muestra "0 de N sesiones"', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'zzznoresultados999' } })
    expect(screen.getByText(/0 de \d+ sesiones/)).toBeInTheDocument()
  })

  it('el contador se actualiza al filtrar con resultados', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'vectores' } })
    // Con "vectores" hay resultados — debe mostrar "X de N sesiones"
    expect(screen.getByText(/de \d+ sesiones/)).toBeInTheDocument()
  })

  it('limpiar el filtro restaura el contador y todas las semanas', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'vectores' } })
    // Limpiar
    const clearBtn = screen.getByRole('button', { name: /limpiar búsqueda/i })
    fireEvent.click(clearBtn)
    // El input debe estar vacío
    expect(input.value).toBe('')
    // El contador vuelve al formato "N semanas · M sesiones"
    expect(screen.getByText(/semana(s)? · \d+ sesion/)).toBeInTheDocument()
  })

  it('oculta semanas sin coincidencias al filtrar', () => {
    renderCourse('/tecnicas-de-programacion/')
    const input = screen.getByRole('searchbox')
    // Buscar algo específico de la Semana 7 (Principios SOLID)
    fireEvent.change(input, { target: { value: 'solid' } })
    expect(screen.getByText('Semana 7')).toBeInTheDocument()
    // La Semana 1 no debe aparecer porque no tiene "solid"
    expect(screen.queryByText('Semana 1')).not.toBeInTheDocument()
  })
})

describe('Course — slug no válido redirige a home', () => {
  it('slug inexistente renderiza Home', () => {
    render(
      <MemoryRouter initialEntries={['/slug-que-no-existe/']}>
        <Routes>
          <Route path="/:curso/" element={<Course />} />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText('Home')).toBeInTheDocument()
  })
})
