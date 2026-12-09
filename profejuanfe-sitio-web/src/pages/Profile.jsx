import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import LangToggle from '../components/LangToggle.jsx'
import ShareButton from '../components/ShareButton.jsx'
import RegMarks from '../components/RegMarks.jsx'
import TitleBlock from '../components/TitleBlock.jsx'
import { useT } from '../i18n/useT.js'
import { useSeo } from '../hooks/useSeo.js'

function Profile() {
  const t = useT()
  const meta = useSeo('/perfil-del-profesor/')

  const profileTitleCells = [
    { label: t('profile.tbRolLabel'), value: t('profile.tbRolValue') },
    { label: t('profile.tbEmpresaLabel'), value: t('profile.tbEmpresaValue') },
    { label: t('profile.tbDocenciaLabel'), value: t('profile.tbDocenciaValue') },
    { label: t('profile.tbCodigoLabel'), value: t('profile.tbCodigoValue') },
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
      <div className="page-profile">
      <section className="profile-sheet">
        <RegMarks corners={['tl', 'tr']} />
        <div className="profile-sheet-inner">
          <Header
            navClassName="profile-nav"
            showBreadcrumb
            breadcrumbLabel={t('profile.breadcrumb')}
            langToggle={<LangToggle />}
            shareButton={<ShareButton label={t('common.share')} copiedLabel="¡Enlace copiado!" />}
          />

          <div className="profile-head">
            <img
              className="avatar-photo"
              src="/assets/img/juanfe-profile.png"
              alt="Juan Felipe Quintana Gómez"
            />
            <div>
              <h1 className="profile-name home-display">Juan Felipe Quintana Gómez</h1>
              <p className="profile-role">{t('profile.roleLine')}</p>
              <div className="profile-contact">
                <a href="mailto:juanfedevmaster@gmail.com">
                  <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
                  </svg>
                  juanfedevmaster@gmail.com
                </a>
                <a
                  href="https://www.linkedin.com/in/juan-felipe-quintana-g%C3%B3mez-94b86337"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg className="icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          <TitleBlock cells={profileTitleCells} />
        </div>
      </section>

      <div className="profile-wrap">

        <section className="profile-section">
          <div className="sec-head">
            <h2>{t('profile.secAcerca')}</h2>
          </div>
          <div className="profile-summary">
            <p>{t('profile.acercaP1')}</p>
            <p>{t('profile.acercaP2')}</p>
            <p>{t('profile.acercaP3')}</p>
            <p>{t('profile.acercaP4')}</p>
            <p>{t('profile.acercaP5')}</p>
          </div>
        </section>

        <section className="profile-section">
          <div className="sec-head">
            <h2>{t('profile.secCursos')}</h2>
            <span className="home-mono">{t('profile.cursosCount')}</span>
          </div>
          <div className="course-grid">
            <div className="course-card">
              <h4 className="home-display">{t('profile.course1Title')}</h4>
              <p>{t('profile.course1Desc')}</p>
            </div>
            <div className="course-card">
              <h4 className="home-display">{t('profile.course2Title')}</h4>
              <p>{t('profile.course2Desc')}</p>
            </div>
            <div className="course-card">
              <h4 className="home-display">{t('profile.course3Title')}</h4>
              <p>{t('profile.course3Desc')}</p>
            </div>
            <div className="course-card">
              <h4 className="home-display">{t('profile.course4Title')}</h4>
              <p>{t('profile.course4Desc')}</p>
            </div>
            <div className="course-card course-card-wide">
              <h4 className="home-display">{t('profile.course5Title')}</h4>
              <p>{t('profile.course5Desc')}</p>
            </div>
          </div>
        </section>

        <section className="profile-section">
          <div className="sec-head">
            <h2>{t('profile.secAptitudes')}</h2>
          </div>
          <div className="tech-grid home-mono">
            <span className="badge"><span className="dot"></span>.NET / C#</span>
            <span className="badge"><span className="dot"></span>Azure</span>
            <span className="badge"><span className="dot"></span>Azure Service Bus</span>
            <span className="badge"><span className="dot"></span>Event Grid</span>
            <span className="badge"><span className="dot"></span>Logic Apps</span>
            <span className="badge"><span className="dot"></span>Cosmos DB</span>
            <span className="badge"><span className="dot"></span>Hangfire</span>
            <span className="badge"><span className="dot"></span>Microsoft Service Fabric</span>
            <span className="badge"><span className="dot"></span>{t('profile.skillMicroservicios')}</span>
            <span className="badge"><span className="dot"></span>{t('profile.skillEventDriven')}</span>
            <span className="badge"><span className="dot"></span>{t('profile.skillAgentes')}</span>
            <span className="badge"><span className="dot"></span>Clean Architecture / SOLID</span>
          </div>
        </section>

        <section className="profile-section">
          <div className="sec-head">
            <h2>{t('profile.secExperiencia')}</h2>
          </div>
          <div className="timeline">

            <div className="timeline-item">
              <div className="period">{t('profile.job1Period')}</div>
              <h3 className="home-display">{t('profile.job1Title')}</h3>
              <p className="org">{t('profile.job1Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job1Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job2Period')}</div>
              <h3 className="home-display">{t('profile.job2Title')}</h3>
              <p className="org">{t('profile.job2Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job2Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job3Period')}</div>
              <h3 className="home-display">{t('profile.job3Title')}</h3>
              <p className="org">{t('profile.job3Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job3Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job4Period')}</div>
              <h3 className="home-display">{t('profile.job4Title')}</h3>
              <p className="org">{t('profile.job4Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job4Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job5Period')}</div>
              <h3 className="home-display">{t('profile.job5Title')}</h3>
              <p className="org">{t('profile.job5Org')}</p>
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job6Period')}</div>
              <h3 className="home-display">{t('profile.job6Title')}</h3>
              <p className="org">{t('profile.job6Org')}</p>
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job7Period')}</div>
              <h3 className="home-display">{t('profile.job7Title')}</h3>
              <p className="org">{t('profile.job7Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job7Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job8Period')}</div>
              <h3 className="home-display">{t('profile.job8Title')}</h3>
              <p className="org">{t('profile.job8Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job8Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job9Period')}</div>
              <h3 className="home-display">{t('profile.job9Title')}</h3>
              <p className="org">{t('profile.job9Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job9Bullets') }} />
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job10Period')}</div>
              <h3 className="home-display">{t('profile.job10Title')}</h3>
              <p className="org">{t('profile.job10Org')}</p>
            </div>

            <div className="timeline-item">
              <div className="period">{t('profile.job11Period')}</div>
              <h3 className="home-display">{t('profile.job11Title')}</h3>
              <p className="org">{t('profile.job11Org')}</p>
              <ul dangerouslySetInnerHTML={{ __html: t('profile.job11Bullets') }} />
            </div>

          </div>
        </section>

        <section className="profile-section">
          <div className="two-col">
            <div>
              <div className="sec-head">
                <h2>{t('profile.secEducacion')}</h2>
              </div>
              <div className="simple-list">
                <div>
                  <p className="item-title">{t('profile.edu1Title')}</p>
                  <p className="item-meta">{t('profile.edu1Meta')}</p>
                </div>
                <div>
                  <p className="item-title">{t('profile.edu2Title')}</p>
                  <p className="item-meta">{t('profile.edu2Meta')}</p>
                </div>
              </div>
            </div>

            <div>
              <div className="sec-head">
                <h2>{t('profile.secCertificaciones')}</h2>
              </div>
              <div className="simple-list">
                <div><p className="item-title">{t('profile.cert1')}</p></div>
                <div><p className="item-title">{t('profile.cert2')}</p></div>
                <div><p className="item-title">{t('profile.cert3')}</p></div>
                <div><p className="item-title">{t('profile.cert4')}</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="profile-section">
          <div className="two-col">
            <div>
              <div className="sec-head">
                <h2>{t('profile.secIdiomas')}</h2>
              </div>
              <div className="simple-list">
                <div>
                  <p className="item-title">{t('profile.idioma1Title')}</p>
                  <p className="item-meta">{t('profile.idioma1Meta')}</p>
                </div>
              </div>
            </div>

            <div>
              <div className="sec-head">
                <h2>{t('profile.secReconocimientos')}</h2>
              </div>
              <div className="simple-list">
                <div><p className="item-title">{t('profile.reco1')}</p></div>
                <div><p className="item-title">{t('profile.reco2')}</p></div>
              </div>
            </div>
          </div>
        </section>

      </div>

      <footer className="profile-footer home-mono">
        {t('profile.footerText')}
      </footer>

      {/* Enlace oculto usado en tests para verificar navegación a Home */}
      <Link to="/" style={{ display: 'none' }} aria-hidden="true">Inicio</Link>
    </div>
    </>
  )
}

export default Profile
