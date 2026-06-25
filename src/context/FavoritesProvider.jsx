import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const FavoritesContext = createContext(null)
const read = () => { try { return JSON.parse(localStorage.getItem('ns.favs')) ?? [] } catch { return [] } }

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(read)

  useEffect(() => {
    try { localStorage.setItem('ns.favs', JSON.stringify(ids)) } catch { /* ignore */ }
  }, [ids])

  const toggle = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }, [])

  const has = useCallback((id) => ids.includes(id), [ids])

  return (
    <FavoritesContext.Provider value={{ ids, toggle, has, count: ids.length }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export const useFavorites = () => useContext(FavoritesContext)
