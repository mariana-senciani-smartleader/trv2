import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Avatar, Badge, Checkbox, Icon, Tag } from '@smartleader/ui';
import {
  type Candidate,
  compatibilityColor,
  formatCandidateDate,
} from '../../data/candidates';
import { useDismissable } from '../../hooks/useDismissable';
import { FavoriteStar } from '../common/FavoriteStar';
import styles from './CandidatosTable.module.css';

export type CandidateRowAction =
  | 'move'
  | 'disqualify'
  | 'favorite'
  | 'add-referral'
  | 'remove-referral';

export interface CandidatosTableProps {
  candidates: Candidate[];
  /** 'stage' · checkbox + kebab + Compatibilidade · 'finalizados' · read-only +
      coluna Status (sem checkbox/kebab). */
  mode: 'stage' | 'finalizados';
  /* Seleção · usados só no mode 'stage'. */
  selectedIds?: Set<string>;
  allOnPageSelected?: boolean;
  someOnPageSelected?: boolean;
  onToggleRow?: (id: string) => void;
  onToggleAllOnPage?: () => void;
  onRowAction?: (action: CandidateRowAction, id: string) => void;
  /** Click na linha (fora do checkbox/kebab) abre o drawer do candidato. */
  onOpenCandidate?: (id: string) => void;
  /** Candidato aberto no drawer · destaca a linha (feedback de seleção). */
  activeId?: string | null;
}

const MENU_WIDTH = 232;

function initialsOf(name: string): string {
  const parts = name.split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* Label de header com a seta decorativa do Figma (não sortável nesta fase). */
function HeaderLabel({ children }: { children: ReactNode }) {
  return (
    <span className={styles.thLabel}>
      {children}
      <span className={styles.thArrow} aria-hidden="true">
        <Icon name="arrow-down" size={12} />
      </span>
    </span>
  );
}

/* Tabela de candidatos da tela "Acompanhar vaga" (Figma 148-21315). Modelada no
   JobsTable (table fixa + checkbox indeterminate + kebab portalizado). O empty
   state é responsabilidade do consumidor (AcompanharVagaView renderiza um
   EmptyState no lugar da tabela quando a página está vazia). */
export function CandidatosTable({
  candidates,
  mode,
  selectedIds,
  allOnPageSelected = false,
  someOnPageSelected = false,
  onToggleRow,
  onToggleAllOnPage,
  onRowAction,
  onOpenCandidate,
  activeId,
}: CandidatosTableProps) {
  const isStage = mode === 'stage';

  /* Menu kebab (mode stage) · portalizado pra document.body · escapa do
     overflow da tabela. Mesma receita da FacilitadoresTable (Phase I.3). */
  const [menuRowId, setMenuRowId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setMenuRowId(null);
    setMenuPos(null);
  }, []);

  useDismissable(menuPanelRef, anchorRef, menuRowId !== null, closeMenu);

  useEffect(() => {
    if (menuRowId === null) return;
    function update() {
      const node = anchorRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 4, left: Math.max(8, rect.right - MENU_WIDTH) });
    }
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [menuRowId]);

  function openMenu(id: string, e: ReactMouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (menuRowId === id) {
      closeMenu();
      return;
    }
    anchorRef.current = e.currentTarget;
    setMenuRowId(id);
  }

  function handleAction(action: CandidateRowAction, id: string) {
    closeMenu();
    onRowAction?.(action, id);
  }

  const menuCandidate = menuRowId ? candidates.find((x) => x.id === menuRowId) ?? null : null;

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <colgroup>
          {isStage ? (
            <>
              <col style={{ width: '38%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '16%' }} />
              <col style={{ width: '24%' }} />
              <col style={{ width: '6%' }} />
            </>
          ) : (
            <>
              <col style={{ width: '34%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '16%' }} />
            </>
          )}
        </colgroup>
        <thead>
          <tr className={styles.headerRow}>
            <th className={styles.th} scope="col">
              {isStage ? (
                <div className={styles['th--leadCell']}>
                  <span className={styles.checkboxCell}>
                    <Checkbox
                      checked={allOnPageSelected}
                      indeterminate={!allOnPageSelected && someOnPageSelected}
                      onChange={() => onToggleAllOnPage?.()}
                      aria-label={
                        allOnPageSelected
                          ? 'Desmarcar todos os candidatos da página'
                          : 'Selecionar todos os candidatos da página'
                      }
                    />
                  </span>
                  <HeaderLabel>Candidato</HeaderLabel>
                </div>
              ) : (
                <HeaderLabel>Candidato</HeaderLabel>
              )}
            </th>
            <th className={styles.th} scope="col">
              <HeaderLabel>Tipo</HeaderLabel>
            </th>
            <th className={styles.th} scope="col">
              <HeaderLabel>Compatibilidade</HeaderLabel>
            </th>
            <th className={styles.th} scope="col">
              <HeaderLabel>Data candidatura</HeaderLabel>
            </th>
            {isStage ? (
              <th className={`${styles.th} ${styles['th--actions']}`} scope="col">
                <span className={styles.srOnly}>Ações</span>
              </th>
            ) : (
              <th className={styles.th} scope="col">
                Status
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => {
            const isSelected = selectedIds?.has(c.id) ?? false;
            return (
              <tr
                key={c.id}
                className={styles.row}
                data-selected={isStage && isSelected ? 'true' : undefined}
                data-active={c.id === activeId ? 'true' : undefined}
                onClick={() => onOpenCandidate?.(c.id)}
              >
                <td className={styles.td}>
                  <div className={styles.leadCell}>
                    {isStage && (
                      <span
                        className={styles.checkboxCell}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={isSelected}
                          onChange={() => onToggleRow?.(c.id)}
                          aria-label={`Selecionar ${c.name}`}
                        />
                      </span>
                    )}
                    <Avatar
                      size="md"
                      src={c.avatarUrl}
                      initials={initialsOf(c.name)}
                      color={c.avatarColor}
                      alt={c.name}
                    />
                    <div className={styles.leadText}>
                      <span className={styles.leadNameRow}>
                        <span className={styles.leadName}>{c.name}</span>
                        {c.favorite && <FavoriteStar size={16} />}
                      </span>
                      <span className={styles.leadEmailRow}>
                        <span className={styles.leadEmail}>{c.email}</span>
                        {c.referral && <Tag color="brand">Indicação</Tag>}
                      </span>
                    </div>
                  </div>
                </td>
                <td className={styles.td}>
                  <Tag color={c.type === 'externo' ? 'orange' : 'purple'}>
                    {c.type === 'externo' ? 'Externo' : 'Interno'}
                  </Tag>
                </td>
                <td className={styles.td}>
                  <Tag color={compatibilityColor(c.compatibility)}>{c.compatibility}%</Tag>
                </td>
                <td className={styles.td}>{formatCandidateDate(c.appliedAt)}</td>
                {isStage ? (
                  <td
                    className={`${styles.td} ${styles['td--actions']}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className={styles.kebabBtn}
                      data-active={menuRowId === c.id || undefined}
                      onClick={(e) => openMenu(c.id, e)}
                      aria-haspopup="menu"
                      aria-expanded={menuRowId === c.id}
                      aria-label={`Ações para ${c.name}`}
                    >
                      <Icon name="dots-vertical" size={20} />
                    </button>
                  </td>
                ) : (
                  <td className={styles.td}>
                    <Badge
                      type="badge-modern"
                      icon="dot"
                      color={c.outcome === 'aprovado' ? 'success' : 'gray'}
                    >
                      {c.outcome === 'aprovado' ? 'Aprovado' : 'Desqualificado'}
                    </Badge>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Menu kebab portalizado · escapa do overflow:hidden do card. */}
      {menuRowId !== null &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuPanelRef}
            className={styles.menu}
            style={{ top: menuPos.top, left: menuPos.left }}
            role="menu"
          >
            <div className={styles.options}>
              <button
                type="button"
                className={styles.option}
                role="menuitem"
                onClick={() => handleAction('move', menuRowId)}
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name="flip-forward" size={18} />
                </span>
                Mover para próxima etapa
              </button>
              <button
                type="button"
                className={styles.option}
                role="menuitem"
                onClick={() => menuRowId && handleAction('favorite', menuRowId)}
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name="star-01" size={18} />
                </span>
                {menuCandidate?.favorite ? 'Desfavoritar' : 'Favoritar'}
              </button>
              <button
                type="button"
                className={styles.option}
                role="menuitem"
                onClick={() =>
                  menuRowId &&
                  handleAction(menuCandidate?.referral ? 'remove-referral' : 'add-referral', menuRowId)
                }
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name={menuCandidate?.referral ? 'user-x-01' : 'user-plus-01'} size={18} />
                </span>
                {menuCandidate?.referral ? 'Remover indicação' : 'Adicionar indicação'}
              </button>
            </div>
            <div className={styles.divider} role="separator" />
            <div className={styles.options}>
              <button
                type="button"
                className={styles.option}
                data-destructive="true"
                role="menuitem"
                onClick={() => handleAction('disqualify', menuRowId)}
              >
                <span className={styles.optionIcon} aria-hidden="true">
                  <Icon name="x-circle" size={18} />
                </span>
                Desqualificar
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
