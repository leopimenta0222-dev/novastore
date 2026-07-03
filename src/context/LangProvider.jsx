import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { TRANSLATIONS } from '../lib/translations'

const LangContext = createContext(null)
const LS_KEY = 'novastore.lang'

const readLang = () => {
  try {
    const v = localStorage.getItem(LS_KEY)
    return v === 'en' || v === 'pt' ? v : 'pt'
  } catch {
    return 'pt'
  }
}

// Replace {placeholders} with values from `vars`.
const interpolate = (str, vars) => {
  if (!vars || typeof str !== 'string') return str
  return str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readLang)

  useEffect(() => {
    try { localStorage.setItem(LS_KEY, lang) } catch { /* ignore */ }
    try { document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR' } catch { /* ignore */ }
  }, [lang])

  const setLang = useCallback((next) => {
    setLangState(next === 'en' ? 'en' : 'pt')
  }, [])

  // t(key) -> TRANSLATIONS[lang][key] ?? key. Optional vars for {placeholder} interpolation.
  const t = useCallback((key, vars) => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.pt
    const val = dict[key] ?? key
    return interpolate(val, vars)
  }, [lang])

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export const useLang = () => useContext(LangContext)
