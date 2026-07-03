/* eslint-disable react-refresh/only-export-components -- provider + hook colocados (padrão do módulo studio): o Provider e o useEditableImage vivem juntos; separar quebraria os imports consumidores */
import { createContext, useCallback, useContext, useMemo } from "react"
import type { ReactNode } from "react"

interface EditableImageContextValue {
  isEditing: boolean
  /** Retorna a URL override (data URL) do usuário ou undefined. */
  getOverride: (imageKey: string) => string | undefined
  /** Atualiza um override. Passa "" para limpar (volta ao default). */
  setOverride: (imageKey: string, value: string) => void
}

const EditableImageContext = createContext<EditableImageContextValue | null>(null)

interface EditableImageProviderProps {
  isEditing: boolean
  overrides?: Record<string, string>
  onOverridesChange?: (next: Record<string, string>) => void
  children: ReactNode
}

/**
 * Provider que expõe overrides de imagem por chave estável. Idêntico em
 * espírito ao `EditableTextProvider`: mantém um `Record<string, string>`
 * onde a chave identifica um asset e o valor é uma data URL (ou path).
 *
 * O studio passa o `Record` salvo + handler de mudança; em modo readonly
 * (preview/publicado) só passa o `Record` sem handler.
 */
export function EditableImageProvider({
  isEditing,
  overrides,
  onOverridesChange,
  children,
}: EditableImageProviderProps) {
  const getOverride = useCallback(
    (key: string) => overrides?.[key],
    [overrides],
  )

  const setOverride = useCallback(
    (key: string, value: string) => {
      if (!onOverridesChange) return
      const next = { ...(overrides ?? {}) }
      if (!value) {
        delete next[key]
      } else {
        next[key] = value
      }
      onOverridesChange(next)
    },
    [overrides, onOverridesChange],
  )

  const value = useMemo<EditableImageContextValue>(
    () => ({ isEditing, getOverride, setOverride }),
    [isEditing, getOverride, setOverride],
  )

  return (
    <EditableImageContext.Provider value={value}>{children}</EditableImageContext.Provider>
  )
}

/**
 * Hook que retorna a URL efetiva da imagem e um setter. Quando há override,
 * usa ele; caso contrário, retorna `defaultUrl`. Se não estiver dentro de
 * um `EditableImageProvider`, retorna `defaultUrl` e `isEditing=false`.
 */
export function useEditableImage(imageKey: string, defaultUrl: string) {
  const ctx = useContext(EditableImageContext)
  const override = ctx?.getOverride(imageKey)
  const url = override ?? defaultUrl
  const setUrl = useCallback(
    (next: string) => {
      ctx?.setOverride(imageKey, next)
    },
    [ctx, imageKey],
  )
  return {
    url,
    setUrl,
    isEditing: Boolean(ctx?.isEditing),
    isOverridden: typeof override === "string",
  }
}
