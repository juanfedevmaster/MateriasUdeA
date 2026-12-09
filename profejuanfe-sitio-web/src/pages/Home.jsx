import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import LangToggle from '../components/LangToggle.jsx'
import ShareButton from '../components/ShareButton.jsx'
import RegMarks from '../components/RegMarks.jsx'
import TitleBlock from '../components/TitleBlock.jsx'
import { useT } from '../i18n/useT.js'
import { UDEA_SLUGS } from '../data/courses.js'
import { useSeo } from '../hooks/useSeo.js'

const ARROW_SVG = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

function Home() {
  const t = useT()
  const meta = useSeo('/')

  const homeTitleCells = [
    { label: t('home.tbDocenteLabel'), value: t('home.tbDocenteValue') },
    { label: t('home.tbEnfoqueLabel'), value: t('home.tbEnfoqueValue') },
    { label: t('home.tbSemestreLabel'), value: t('home.tbSemestreValue') },
    { label: t('home.tbAreaLabel'), value: t('home.tbAreaValue') },
  ]

  const udea_cards = [
    {
      slug: UDEA_SLUGS[0],
      code: t('home.card1Code'),
      title: t('home.card1Title'),
      desc: t('home.card1Desc'),
      cta: t('home.card1Cta'),
    },
    {
      slug: UDEA_SLUGS[1],
      code: t('home.card2Code'),
      title: t('home.card2Title'),
      desc: t('home.card2Desc'),
      cta: t('home.card2Cta'),
    },
    {
      slug: UDEA_SLUGS[2],
      code: t('home.card3Code'),
      title: t('home.card3Title'),
      desc: t('home.card3Desc'),
      cta: t('home.card3Cta'),
    },
    {
      slug: UDEA_SLUGS[3],
      code: t('home.card4Code'),
      title: t('home.card4Title'),
      desc: t('home.card4Desc'),
      cta: t('home.card4Cta'),
    },
  ]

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
      <div className="page-home">
      <section className="home-sheet">
        <RegMarks corners={['tl', 'tr']} />
        <div className="home-sheet-inner">
          <Header
            navClassName="home-nav"
            langToggle={<LangToggle />}
            shareButton={<ShareButton label={t('common.share')} copiedLabel="¡Enlace copiado!" />}
          />

          <div className="home-eyebrow home-mono">{t('home.eyebrow')}</div>
          <h1 className="hero-title home-display">{t('home.heroTitle')}</h1>
          <p className="hero-sub">{t('home.heroSub')}</p>

          <TitleBlock cells={homeTitleCells} />
        </div>
      </section>

      <section className="presenta">
        <img
          className="presenta-avatar"
          src="/assets/img/juanfe-profile.png"
          alt="Juan Felipe Quintana Gómez"
        />
        <div className="presenta-who">
          <div className="presenta-name home-display">Juan Felipe Quintana Gómez</div>
          <div className="presenta-role">{t('home.presentaRole')}</div>
          <div className="presenta-links home-mono">
            <a href="mailto:juanfedevmaster@gmail.com">
              <svg className="icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
              </svg>
              <span>{t('home.correo')}</span>
            </a>
            <a
              href="https://www.linkedin.com/in/juan-felipe-quintana-g%C3%B3mez-94b86337"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              {t('home.linkedin')}
            </a>
          </div>
        </div>
        <Link className="presenta-more home-mono" to="/perfil-del-profesor/">
          {t('home.trayectoria')}
        </Link>
      </section>

      {/* Sección 1: Asignaturas · Universidad de Antioquia */}
      <section className="home-courses">
        <div className="courses-head">
          <h2 className="home-display">{t('home.coursesHead')}</h2>
          <span className="home-mono">{t('home.coursesCount')}</span>
        </div>
        <div className="home-grid">
          {udea_cards.map((card) => (
            <Link key={card.slug} className="home-card" to={`/${card.slug}/`}>
              <div className="card-top">
                <span className="card-top-left">
                  <span className="sheet-no home-mono">{card.code}</span>
                  <span className="lang-badge home-mono">{t('home.langOnly')}</span>
                </span>
                <span className="home-status live">{t('home.statusLive')}</span>
              </div>
              <h3 className="home-display">{card.title}</h3>
              <p>{card.desc}</p>
              <span className="go">
                {card.cta} {ARROW_SVG}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Sección 2: Repositorios del semestre */}
      <section className="home-courses">
        <div className="courses-head">
          <h2 className="home-display">Repositorios del semestre</h2>
          <span className="home-mono">GitHub · 2026-2</span>
        </div>
        <p style={{ margin: '0 0 1.5rem', maxWidth: '680px', lineHeight: '1.6' }}>
          Estos repositorios se alimentan continuamente durante el semestre — presentaciones,
          ejemplos de código, recursos y material de apoyo se publican a medida que avanza cada
          curso.
        </p>
        <div className="home-grid">
          <a
            className="home-card"
            href="https://github.com/juanfedevmaster/Arquitectura2026-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="card-top">
              <span className="card-top-left">
                <span className="sheet-no home-mono">ARQUITECTURA DE SOFTWARE</span>
              </span>
              <span className="home-status live">GitHub</span>
            </div>
            <h3 className="home-display">Arquitectura de Software 2026-2</h3>
            <p>
              Presentaciones, ejemplos de estilos y patrones arquitectónicos, plantillas de ADR y
              diagramas de referencia por unidad.
            </p>
            <span className="go">Ver repositorio {ARROW_SVG}</span>
          </a>

          <a
            className="home-card"
            href="https://github.com/juanfedevmaster/calidad-de-software"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="card-top">
              <span className="card-top-left">
                <span className="sheet-no home-mono">CALIDAD DE SOFTWARE</span>
              </span>
              <span className="home-status live">GitHub</span>
            </div>
            <h3 className="home-display">Calidad de Software</h3>
            <p>
              Guías de casos de prueba, ejemplos con Gherkin, configuraciones de SonarCloud,
              pipelines de CI de referencia y recursos sobre métricas y automatización.
            </p>
            <span className="go">Ver repositorio {ARROW_SVG}</span>
          </a>

          <a
            className="home-card"
            href="https://github.com/juanfedevmaster/ProgrammingTechniques2026-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="card-top">
              <span className="card-top-left">
                <span className="sheet-no home-mono">TÉCNICAS DE PROGRAMACIÓN</span>
              </span>
              <span className="home-status live">GitHub</span>
            </div>
            <h3 className="home-display">Técnicas de Programación 2026-2</h3>
            <p>
              Ejercicios, ejemplos de código y material del curso. Base de referencia para buenas
              prácticas de construcción de software que complementan el trabajo arquitectónico.
            </p>
            <span className="go">Ver repositorio {ARROW_SVG}</span>
          </a>
        </div>
      </section>

      {/* Sección 3: FreeTech Community */}
      <section className="home-courses">
        <div className="courses-head">
          <h2 className="home-display">FreeTech Community</h2>
          <span className="home-mono">Comunidad · Spring Boot</span>
        </div>
        <p style={{ margin: '0 0 1.5rem', maxWidth: '680px', lineHeight: '1.6' }}>
          Material, guías y recursos del curso de Backend con Spring Boot para la comunidad
          FreeTech — instalación del entorno, semanas de contenido y presentaciones del curso.
        </p>
        <div className="home-grid">
          <Link className="home-card" to="/freetech-community/">
            <div className="card-top">
              <span className="card-top-left">
                <span className="sheet-no home-mono">FREETECH COMMUNITY</span>
              </span>
              <span className="home-status live">Disponible</span>
            </div>
            <h3 className="home-display">Backend con Spring Boot</h3>
            <p>
              Java 21, Spring Boot 4, VS Code y PostgreSQL — entorno, prácticas y presentaciones
              semana a semana.
            </p>
            <span className="go">Ver material {ARROW_SVG}</span>
          </Link>
        </div>
      </section>

      <footer className="home-footer home-mono">
        <span>
          © 2026 <strong>Juan Felipe Quintana Gómez</strong> · {t('home.footerDept')}
        </span>
        <span>{t('home.footerRev')}</span>
      </footer>
    </div>
    </>
  )
}

export default Home
