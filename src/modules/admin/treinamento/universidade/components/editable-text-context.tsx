/* eslint-disable react-refresh/only-export-components -- arquivo de contexto: exporta os componentes (Provider, EditableText) junto com o hook useEditableText (mover o hook quebraria os imports dos consumidores) */
import { createContext, useCallback, useContext, useMemo } from "react"
import type { ReactNode } from "react"

interface EditableTextContextValue {
  isEditing: boolean
  /** Retorna o override do usuário ou undefined. */
  getOverride: (textKey: string) => string | undefined
  /** Atualiza um override. Passa "" para limpar (volta ao default). */
  setOverride: (textKey: string, value: string) => void
  isHidden: (textKey: string) => boolean
}

const EditableTextContext = createContext<EditableTextContextValue | null>(null)

interface EditableTextProviderProps {
  isEditing: boolean
  overrides?: Record<string, string>
  onOverridesChange?: (next: Record<string, string>) => void
  hiddenKeys?: string[]
  children: ReactNode
}

export function EditableTextProvider({
  isEditing,
  overrides,
  onOverridesChange,
  hiddenKeys,
  children,
}: EditableTextProviderProps) {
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

  const isHidden = useCallback(
    (key: string) => hiddenKeys?.includes(key) === true,
    [hiddenKeys],
  )

  const value = useMemo<EditableTextContextValue>(
    () => ({ isEditing, getOverride, setOverride, isHidden }),
    [isEditing, getOverride, setOverride, isHidden],
  )

  return (
    <EditableTextContext.Provider value={value}>{children}</EditableTextContext.Provider>
  )
}

/**
 * Hook que retorna o valor efetivo do texto e um setter. Quando há override,
 * usa ele; caso contrário, retorna o `defaultValue`. Se não estiver dentro
 * de um `EditableTextProvider`, retorna `defaultValue` e `isEditing=false`.
 */
export function useEditableText(textKey: string, defaultValue: string) {
  const ctx = useContext(EditableTextContext)
  const override = ctx?.getOverride(textKey)
  const value = override ?? defaultValue
  const setValue = useCallback(
    (next: string) => {
      ctx?.setOverride(textKey, next)
    },
    [ctx, textKey],
  )
  return {
    value,
    setValue,
    isEditing: Boolean(ctx?.isEditing),
    isOverridden: typeof override === "string",
    isHidden: Boolean(ctx?.isHidden(textKey)),
  }
}

/** Read many fields in a data-driven card without calling hooks in a loop. */
export function useLandingCopy() {
  const ctx = useContext(EditableTextContext)
  return (key: string, fallback: string) =>
    ctx?.isHidden(key) ? "" : (ctx?.getOverride(key) ?? fallback)
}

interface EditableTextProps {
  /** Chave estável usada para persistir o override. */
  textKey: string
  /** Valor exibido quando não há override. */
  defaultValue: string
  /** Tag HTML do elemento de display (h1, h2, span, p, etc.). */
  as?: keyof React.JSX.IntrinsicElements
  /** Classe aplicada ao elemento de display E ao input em modo edit. */
  className?: string
  /** Quando true, usa textarea com múltiplas linhas. */
  multiline?: boolean
  /** Forçar quebras de linha em \n no display readonly. */
  preserveLineBreaks?: boolean
  /** Placeholder no input quando vazio. */
  placeholder?: string
  /** Estilo inline aplicado ao display (raro). */
  style?: React.CSSProperties
  /** Children alternativo: se não passar, usa `value`. Útil para JSX customizado. */
  children?: (value: string) => ReactNode
}

/**
 * Renderiza um texto que vira input/textarea quando o pai está em modo edit.
 * Usa borda tracejada sutil para indicar editabilidade.
 */
export function EditableText({
  textKey,
  defaultValue,
  as,
  className = "",
  multiline = false,
  preserveLineBreaks = false,
  placeholder,
  style,
  children,
}: EditableTextProps) {
  const { value, setValue, isEditing, isHidden } = useEditableText(textKey, defaultValue)

  if (isHidden) return null

  if (isEditing) {
    if (multiline) {
      return (
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          rows={3}
          placeholder={placeholder ?? defaultValue}
          style={style}
          className={`${className} bg-transparent border border-dashed border-foreground/20 hover:border-foreground/40 focus:border-primary/50 rounded px-2 py-1 focus:outline-none w-full resize-y`}
        />
      )
    }
    return (
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        placeholder={placeholder ?? defaultValue}
        style={style}
        className={`${className} bg-transparent border border-dashed border-foreground/20 hover:border-foreground/40 focus:border-primary/50 rounded px-2 py-0.5 focus:outline-none`}
      />
    )
  }

  // Display readonly
  const Tag = (as ?? "span") as keyof React.JSX.IntrinsicElements
  if (children) {
    // children é uma render-prop quando o caller quer customizar a saída.
    // Tag genérico em React precisa de createElement.
    const ChildTag = Tag as unknown as React.ElementType
    return (
      <ChildTag className={className} style={style}>
        {children(value)}
      </ChildTag>
    )
  }
  if (preserveLineBreaks && value.includes("\n")) {
    const lines = value.split("\n")
    const TagWithBreaks = Tag as unknown as React.ElementType
    return (
      <TagWithBreaks className={className} style={style}>
        {lines.map((line, i) => (
          <span key={i}>
            {line}
            {i < lines.length - 1 && <br />}
          </span>
        ))}
      </TagWithBreaks>
    )
  }
  const SimpleTag = Tag as unknown as React.ElementType
  return (
    <SimpleTag className={className} style={style}>
      {value}
    </SimpleTag>
  )
}
