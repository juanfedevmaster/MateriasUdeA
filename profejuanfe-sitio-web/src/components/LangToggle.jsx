import { useLang } from '../i18n/useLang.js'

const GLOBE_SVG = (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20" />
  </svg>
)

function LangToggle() {
  const { lang, setLang, dict } = useLang()

  function handleClick() {
    setLang(lang === 'es' ? 'en' : 'es')
  }

  return (
    <button className="share-btn" id="lang-toggle" type="button" onClick={handleClick}>
      {GLOBE_SVG}
      <span className="label">{dict.common.langToggle}</span>
    </button>
  )
}

export default LangToggle
