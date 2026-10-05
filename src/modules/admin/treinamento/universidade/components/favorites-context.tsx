/* eslint-disable react-refresh/only-export-components -- arquivo de contexto: exporta Provider + hook useFavorites juntos (mover o hook quebraria os imports dos consumidores) */
import { createContext, useCallback, useContext, useState } from "react"
import { getFavorites, toggleFavorite as toggleFavoriteStorage } from "@/lib/favorites"
import { getPreviewFavorites, togglePreviewFavorite } from '@/lib/studio/preview-viewer'

type FavoritesContextValue = {
  favoriteIds: Set<string>
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)

export function FavoritesProvider({ children, previewSessionKey }: { children: React.ReactNode; previewSessionKey?: string }) {
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(() => new Set(previewSessionKey ? getPreviewFavorites(previewSessionKey) : getFavorites()))

  const toggleFavorite = useCallback((id: string) => {
    const next = previewSessionKey ? togglePreviewFavorite(previewSessionKey, id) : toggleFavoriteStorage(id)
    setFavoriteIds(new Set(next))
  }, [previewSessionKey])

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
