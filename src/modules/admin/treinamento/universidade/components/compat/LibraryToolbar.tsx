import type { CSSProperties, ReactNode } from 'react'
import {
  BookOpen,
  Clapperboard,
  Heart,
  ListFilter,
  Pencil,
  Plus,
  Route,
} from 'lucide-react'
import styles from './LibraryToolbar.module.css'

export type LibraryTab = 'conteudo' | 'conteudos' | 'trilhas' | 'favoritos'

export interface LibraryFilterOption {
  value: string
  label: string
}

export interface LibraryToolbarProps {
  /** Aba ativa. */
  activeTab: LibraryTab
  /** Troca de aba. */
  onTabChange: (tab: LibraryTab) => void

  /** Labels das abas. */
  conteudoLabel?: string
  /** Label da aba Conteúdos (entre Todos/Conteúdo e Trilhas). */
  conteudosLabel?: string
  trilhasLabel?: string
  favoritosLabel?: string

  /**
   * Exibe a aba Conteúdos ao lado de Trilhas (ex.: catálogo unificado da academia).
   * Default: false (universidade mantém 3 abas).
   */
  showConteudosTab?: boolean

  /**
   * Render-props opcionais para substituir o nó de texto de cada aba
   * (mantendo ícone + classes). Quando ausentes, usa `*Label` como hoje.
   */
  renderConteudoLabel?: (def: string) => ReactNode
  renderConteudosLabel?: (def: string) => ReactNode
  renderTrilhasLabel?: (def: string) => ReactNode
  renderFavoritosLabel?: (def: string) => ReactNode

  /* --- Filtro de progresso (aparece só na aba Conteúdo) --- */
  /** Exibe o filtro de progresso. */
  showFilter?: boolean
  filterValue?: string
  onFilterChange?: (value: string) => void
  filterOptions?: LibraryFilterOption[]

  /* --- Botão Editar ordem --- */
  /** Exibe o botão de editar ordem. */
  showEditButton?: boolean
  isEditMode?: boolean
  onToggleEdit?: () => void
  editLabel?: string
  doneLabel?: string

  /* --- Botão Adicionar --- */
  /** Exibe o botão de adicionar conteúdo. */
  showAddButton?: boolean
  addLabel?: string
  onAdd?: () => void

  className?: string
  style?: CSSProperties
}

const DEFAULT_FILTER_OPTIONS: LibraryFilterOption[] = [
  { value: 'all', label: 'Todos' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'not_started', label: 'Não concluídos' },
]

/**
 * Barra de abas + filtro + ações da landing da Universidade Corporativa:
 * abas Conteúdo [/ Conteúdos] / Trilhas / Favoritos, filtro de progresso
 * (na aba Conteúdo/Conteúdos) e botões "Editar ordem" + "Adicionar conteúdo".
 * Componente controlled.
 */
export function LibraryToolbar({
  activeTab,
  onTabChange,
  conteudoLabel = 'Conteúdo',
  conteudosLabel = 'Conteúdos',
  trilhasLabel = 'Trilhas',
  favoritosLabel = 'Meus Favoritos',
  showConteudosTab = false,
  renderConteudoLabel,
  renderConteudosLabel,
  renderTrilhasLabel,
  renderFavoritosLabel,
  showFilter = true,
  filterValue = 'all',
  onFilterChange,
  filterOptions = DEFAULT_FILTER_OPTIONS,
  showEditButton = true,
  isEditMode = false,
  onToggleEdit,
  editLabel = 'Editar ordem',
  doneLabel = 'Concluir',
  showAddButton = true,
  addLabel = 'Adicionar conteúdo',
  onAdd,
  className,
  style,
}: LibraryToolbarProps) {
  const tab = (
    id: LibraryTab,
    label: string,
    icon: ReactNode,
    renderLabel?: (def: string) => ReactNode
  ) => (
    <button
      type="button"
      onClick={() => onTabChange(id)}
      className={[styles.tab, activeTab === id ? styles.tabActive : '']
        .filter(Boolean)
        .join(' ')}
    >
      {icon}
      {renderLabel ? renderLabel(label) : <span>{label}</span>}
    </button>
  )

  const filterVisible =
    showFilter && (activeTab === 'conteudo' || activeTab === 'conteudos')

  return (
    <div
      className={[styles.toolbar, className ?? ''].filter(Boolean).join(' ')}
      style={style}
    >
      <div className={styles.tabs}>
        {tab(
          'conteudo',
          conteudoLabel,
          <BookOpen size={14} aria-hidden />,
          renderConteudoLabel
        )}
        {showConteudosTab
          ? tab(
              'conteudos',
              conteudosLabel,
              <Clapperboard size={14} aria-hidden />,
              renderConteudosLabel
            )
          : null}
        {tab(
          'trilhas',
          trilhasLabel,
          <Route size={14} aria-hidden />,
          renderTrilhasLabel
        )}
        {tab(
          'favoritos',
          favoritosLabel,
          <Heart size={14} aria-hidden />,
          renderFavoritosLabel
        )}
      </div>

      {filterVisible && (
        <div className={styles.filter}>
          <ListFilter size={16} className={styles.filterIcon} aria-hidden />
          <select
            value={filterValue}
            onChange={(e) => onFilterChange?.(e.target.value)}
            className={styles.select}
            aria-label="Exibir conteúdos"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={styles.actions}>
        {showEditButton && (
          <button
            type="button"
            onClick={onToggleEdit}
            className={[styles.editBtn, isEditMode ? styles.editBtnActive : '']
              .filter(Boolean)
              .join(' ')}
          >
            <Pencil size={14} aria-hidden />
            <span>{isEditMode ? doneLabel : editLabel}</span>
          </button>
        )}
        {showAddButton && (
          <button type="button" onClick={onAdd} className={styles.addBtn}>
            <Plus size={14} aria-hidden />
            <span>{addLabel}</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default LibraryToolbar
