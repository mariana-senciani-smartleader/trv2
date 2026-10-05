/* eslint-disable react-refresh/only-export-components -- provider + hook colocados (padrão do módulo universidade): AdminProvider e useAdmin vivem juntos; separar quebraria os imports consumidores */
import { createContext, useCallback, useContext, useState } from "react"

export type ViewMode = "view" | "edit"
/** view = visualização do aluno; edit = Modo Admin (construtor de página) */

export type AdminContextValue = {
  /** Usuário tem perfil Admin (controle de acesso). Por ora mock; depois vir do backend. */
  isAdmin: boolean
  /** Modo atual: view (aluno) ou edit (Modo Admin) */
  viewMode: ViewMode
  /** Ativo quando viewMode === "edit" */
  isAdminMode: boolean
  /** Alterna entre view e edit (só tem efeito se isAdmin) */
  setAdminMode: (active: boolean) => void
  /** Alterna Modo Admin on/off */
  toggleAdminMode: () => void
}

const AdminContext = createContext<AdminContextValue | null>(null)

const MOCK_IS_ADMIN = true

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [viewMode, setViewMode] = useState<ViewMode>("view")

  const isAdminMode = viewMode === "edit"

  const setAdminMode = useCallback((active: boolean) => {
    setViewMode(active ? "edit" : "view")
  }, [])

  const toggleAdminMode = useCallback(() => {
    setViewMode((prev) => (prev === "view" ? "edit" : "view"))
  }, [])

  const value: AdminContextValue = {
    isAdmin: MOCK_IS_ADMIN,
    viewMode,
    isAdminMode,
    setAdminMode,
    toggleAdminMode,
  }

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider")
  return ctx
}
