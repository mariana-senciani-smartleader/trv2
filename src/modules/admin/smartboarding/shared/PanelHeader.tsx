import type { ReactNode } from 'react';
import { Input } from '@smartleader/ui';
import { ChevronDown, Calendar } from 'lucide-react';
import styles from './PanelHeader.module.css';

/* ── Tipos compartilhados ──────────────────────────────────────────────── */

export interface FilterOption {
  /** Texto visível no botão. */
  label: string;
  /** Ícone opcional no lado esquerdo do botão (ex: calendário). */
  iconLeading?: ReactNode;
  onClick?: () => void;
}

/* ── Variação: title ───────────────────────────────────────────────────── */

interface TitleHeaderProps {
  variant: 'title';
  /** Título principal (esquerda). */
  title: string;
  /** Subtítulo / descrição abaixo do título. */
  hint?: string;
  /** Botões à direita (geralmente 1 CTA + opcionais secundários). */
  actions?: ReactNode;
}

/* ── Variação: filter ──────────────────────────────────────────────────── */

interface FilterHeaderProps {
  variant: 'filter';
  /** Placeholder do campo de busca. */
  searchPlaceholder?: string;
  /** Valor do campo de busca (controlado). */
  searchValue?: string;
  /** Callback de mudança no campo de busca. */
  onSearchChange?: (value: string) => void;
  /** Lista de filtros dropdown renderizados como pill-buttons. */
  filters?: FilterOption[];
  /** Botões à direita (ordenar, exportar, CTA principal, etc). */
  actions?: ReactNode;
}

export type PanelHeaderProps = TitleHeaderProps | FilterHeaderProps;

/* ── Componente ────────────────────────────────────────────────────────── */

/**
 * PanelHeader · header reutilizável dentro de ContentContainer.
 *
 * - `variant="title"` · título + hint à esquerda · botões à direita.
 * - `variant="filter"` · busca + filtros à esquerda · botões à direita.
 *
 * Sempre renderiza `<hr>` abaixo separando o header do conteúdo.
 * Fonte visual: Figma Smartleader System 4.0 · node 19810:4769.
 */
export function PanelHeader(props: PanelHeaderProps) {
  return (
    <>
      <div className={styles.header}>
        {/* ── Lado esquerdo ─────────────────── */}
        {props.variant === 'title' ? (
          <div className={styles.titleBlock}>
            <h2 className={styles.title}>{props.title}</h2>
            {props.hint && <p className={styles.hint}>{props.hint}</p>}
          </div>
        ) : (
          <div className={styles.filterBlock}>
            <div className={styles.searchWrapper}>
              <Input
                size="sm"
                placeholder={props.searchPlaceholder ?? 'Buscar...'}
                value={props.searchValue ?? ''}
                onChange={(e) => props.onSearchChange?.(e.target.value)}
                iconLeading={
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M10.5 10.5L13 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                }
              />
            </div>

            {props.filters?.map((filter, i) => (
              <button
                key={i}
                type="button"
                className={styles.filterBtn}
                onClick={filter.onClick}
              >
                {filter.iconLeading && (
                  <span className={styles.filterBtnIcon}>{filter.iconLeading}</span>
                )}
                {filter.label}
                <span className={styles.filterBtnChevron}>
                  <ChevronDown size={14} strokeWidth={2} />
                </span>
              </button>
            ))}
          </div>
        )}

        {/* ── Lado direito: ações ───────────── */}
        {props.actions && (
          <div className={styles.actions}>{props.actions}</div>
        )}
      </div>

      <hr className={styles.divider} aria-hidden="true" />
    </>
  );
}

/* ── Re-export de ícone utilitário pro filter date ─────────────────────── */
export { Calendar as FilterCalendarIcon };
