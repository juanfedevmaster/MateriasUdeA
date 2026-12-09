import { useCallback, useEffect, useMemo, useState } from 'react'
import { LangContext } from './langContext.js'
import esDict from './es.json'
import enDict from './en.json'

const STORAGE_KEY = 'site-lang'
const DICTS = { es: esDict, en: enDict }

function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored === 'en' ? 'en' : 'es'
  })

  useEffect(() => {
    document.documentElement.lang = DICTS[lang].htmlLang
    localStorage.setItem(STORAGE_KEY, lang)
  }, [lang])

  const setLang = useCallback((nextLang) => {
    setLangState(nextLang)
  }, [])

  const value = useMemo(
    () => ({ lang, setLang, dict: DICTS[lang] }),
    [lang, setLang]
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export default LangProvider
