/* eslint-disable react-refresh/only-export-components -- context colocado: Provider + hook useSearchModal no mesmo arquivo (padrão do módulo universidade) */
import React, { createContext, useCallback, useContext, useState } from "react"

interface SearchModalContextValue {
  isOpen: boolean
  openSearchModal: () => void
  closeSearchModal: () => void
  toggleSearchModal: () => void
}

const SearchModalContext = createContext<SearchModalContextValue | null>(null)

export function SearchModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const openSearchModal = useCallback(() => setIsOpen(true), [])
  const closeSearchModal = useCallback(() => setIsOpen(false), [])
  const toggleSearchModal = useCallback(() => setIsOpen((prev) => !prev), [])

  return (
    <SearchModalContext.Provider
      value={{ isOpen, openSearchModal, closeSearchModal, toggleSearchModal }}
    >
      {children}
    </SearchModalContext.Provider>
  )
}

export function useSearchModal() {
  const ctx = useContext(SearchModalContext)
  if (!ctx) {
    throw new Error("useSearchModal must be used within SearchModalProvider")
  }
  return ctx
}
