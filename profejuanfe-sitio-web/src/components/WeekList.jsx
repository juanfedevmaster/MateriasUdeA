/**
 * WeekList — lista de semanas y sesiones del curso.
 *
 * Props:
 *   weeks: Array<{ weekNum: number, sessions: Topic[] }>
 *     Semanas ya filtradas y agrupadas (semanas vacías NO deben incluirse aquí).
 *   courseSlug: string — slug del curso para construir las URLs de los decks.
 */
function WeekList({ weeks, courseSlug }) {
  if (!weeks || weeks.length === 0) return null

  const pluralize = (n, singular, plural) => `${n} ${n === 1 ? singular : plural}`

  const arrowIcon = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )

  return (
    <>
      {weeks.map(({ weekNum, sessions }) => {
        const isStandalone = weekNum === 0
        return (
          <div key={weekNum} className={`week${isStandalone ? ' standalone' : ''}`}>
            <div className="week-head">
              <span className="num home-mono">{String(weekNum).padStart(2, '0')}</span>
              <span className="label home-display">
                {isStandalone ? 'Presentación' : `Semana ${weekNum}`}
              </span>
              <span className="count home-mono">
                {pluralize(sessions.length, 'sesión', 'sesiones')}
              </span>
            </div>
            {sessions.map((topic, i) => {
              const href = topic.url
                ? `/${courseSlug}/${topic.url}`
                : `/${courseSlug}/presentaciones/${topic.slug}/`

              if (topic.available) {
                return (
                  <a key={topic.slug} href={href} className="session">
                    <span className="idx home-mono">{String(i + 1).padStart(2, '0')}</span>
                    <div className="body">
                      <h4 className="home-display">{topic.title}</h4>
                      <p>{topic.subtitle}</p>
                    </div>
                    <div className="go">{arrowIcon}</div>
                  </a>
                )
              }

              return (
                <div key={topic.slug} className="session disabled">
                  <span className="idx home-mono">{String(i + 1).padStart(2, '0')}</span>
                  <div className="body">
                    <h4 className="home-display">{topic.title}</h4>
                    <p>{topic.subtitle}</p>
                  </div>
                  <span className="soon-tag">Próximamente</span>
                </div>
              )
            })}
          </div>
        )
      })}
    </>
  )
}

export default WeekList
