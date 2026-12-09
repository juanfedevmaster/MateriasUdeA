import { useState, useMemo } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo.js'
import { COURSES } from '../data/courses.js'
import { normalize } from '../utils/normalize.js'
import TitleBlock from '../components/TitleBlock.jsx'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import RegMarks from '../components/RegMarks.jsx'
import CourseFilter from '../components/CourseFilter.jsx'
import WeekList from '../components/WeekList.jsx'
import ShareButton from '../components/ShareButton.jsx'

// Importaciones estáticas de topics para que el bundler haga tree-shaking correcto
import tdp from '../data/topics/tecnicas-de-programacion.js'
import cs from '../data/topics/calidad-de-software.js'
import arch from '../data/topics/arquitectura-de-software.js'
import da2 from '../data/topics/diseno-y-analisis-2.js'
import ftc from '../data/topics/freetech-community.js'

const TOPICS_BY_SLUG = {
  'tecnicas-de-programacion': tdp,
  'calidad-de-software': cs,
  'arquitectura-de-software': arch,
  'diseno-y-analisis-2': da2,
  'freetech-community': ftc,
}

const EMPTY_TOPICS = []

function pluralize(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural}`
}

function Course() {
  const { curso } = useParams()
  const [query, setQuery] = useState('')
  const meta = useSeo(`/${curso}/`)

  const course = COURSES[curso]
  // Si el curso no existe, topics queda como array vacío para que los hooks no rompan
  const topics = TOPICS_BY_SLUG[curso] ?? EMPTY_TOPICS

  // Todos los hooks deben estar antes de cualquier return condicional
  const { filteredWeeks, visibleCount } = useMemo(() => {
    const q = normalize(query.trim())
    const weekMap = new Map()

    topics.forEach((topic) => {
      if (!weekMap.has(topic.week)) weekMap.set(topic.week, [])
      weekMap.get(topic.week).push(topic)
    })

    let visible = 0
    const weeks = []

    Array.from(weekMap.keys())
      .sort((a, b) => a - b)
      .forEach((weekNum) => {
        const sessions = weekMap.get(weekNum).filter((t) => {
          if (!q) return true
          return (
            normalize(t.title).includes(q) || normalize(t.subtitle).includes(q)
          )
        })
        if (sessions.length > 0) {
          weeks.push({ weekNum, sessions })
          visible += sessions.length
        }
      })

    return { filteredWeeks: weeks, visibleCount: visible }
  }, [topics, query])

  // Early return después de todos los hooks
  if (!course) {
    return <Navigate to="/" replace />
  }

  const { titleBlock, eyebrow, title, subtitle, code } = course

  const titleCells = [
    code !== undefined ? { label: 'Código', value: code } : null,
    { label: 'Docente', value: titleBlock.docente },
    titleBlock.semestre !== undefined ? { label: 'Semestre', value: titleBlock.semestre } : null,
    { label: 'Estado', value: titleBlock.estado },
  ].filter(Boolean)

  const totalSessions = topics.length
  const weekCount = new Set(topics.map((t) => t.week)).size

  const statsText = query.trim()
    ? `${visibleCount} de ${totalSessions} sesiones`
    : topics.length
      ? `${pluralize(weekCount, 'semana', 'semanas')} · ${pluralize(totalSessions, 'sesión', 'sesiones')}`
      : ''

  const emptyMessage =
    query.trim() && visibleCount === 0
      ? `No hay presentaciones que coincidan con "${query.trim()}".`
      : null

  return (
    <>
      {meta && (
        <>
          <title>{meta.title}</title>
          <meta name="description" content={meta.description} />
          <link rel="canonical" href={meta.canonical} />
          <meta property="og:title" content={meta.ogTitle} />
          <meta property="og:description" content={meta.ogDescription} />
          <meta property="og:url" content={meta.ogUrl} />
          <meta property="og:image" content={meta.ogImage} />
          <meta property="og:type" content={meta.ogType} />
          <meta name="twitter:card" content={meta.twitterCard} />
          <meta name="twitter:title" content={meta.twitterTitle} />
          <meta name="twitter:description" content={meta.twitterDescription} />
          <meta name="twitter:image" content={meta.twitterImage} />
        </>
      )}
      <div className="page-course">
      <section className="course-sheet">
        <RegMarks corners={['tl', 'tr']} />
        <div className="course-sheet-inner">
          <Header
            navClassName="course-nav"
            showBreadcrumb={true}
            breadcrumbLabel="Todas las materias"
            shareButton={<ShareButton label="Compartir" copiedLabel="¡Enlace copiado!" />}
          />
          <div className="course-eyebrow">{eyebrow}</div>
          <h1 className="course-title home-display">{title}</h1>
          <p className="course-sub">{subtitle}</p>
          <TitleBlock cells={titleCells} />
        </div>
      </section>

      <section className="course-content">
        <div className="content-head">
          <h2>Contenido del curso</h2>
          <span className="home-mono">{statsText}</span>
        </div>

        <CourseFilter
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
        />

        {emptyMessage && (
          <p className="course-empty">{emptyMessage}</p>
        )}

        <div id="weeks-container">
          <WeekList weeks={filteredWeeks} courseSlug={curso} />
        </div>
      </section>

      <Footer variant="course" />
    </div>
    </>
  )
}

export default Course
