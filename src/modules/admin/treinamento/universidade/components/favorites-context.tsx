
import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { getFavorites, setFavorites, toggleFavorite as toggleFavoriteStorage } from "@/lib/favorites"

type FavoritesContextValue = {
  favoriteIds: Set<string>
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set(getFavorites()))

  useEffect(() => {
    setFavoriteIds(new Set(getFavorites()))
  }, [])

  const toggleFavorite = useCallback((id: string) => {
    const next = toggleFavoriteStorage(id)
    setFavoriteIds(new Set(next))
  }, [])

  const isFavorite = useCallback(
    (id: string) => favoriteIds.has(id),
    [favoriteIds]
  )

  return (
    <FavoritesContext.Provider value={{ favoriteIds, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider")
  return ctx
}
